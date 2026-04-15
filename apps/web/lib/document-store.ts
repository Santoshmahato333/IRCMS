import { randomUUID } from 'crypto';
import { mkdir, readFile, rename, stat, writeFile } from 'fs/promises';
import path from 'path';

const ROOT_DIR = path.resolve(process.cwd(), '.storage');
const FILES_DIR = path.join(ROOT_DIR, 'documents');
const INDEX_FILE = path.join(ROOT_DIR, 'documents-index.json');

export type DocumentVerificationStatus = 'uploaded' | 'under_review' | 'verified' | 'rejected';

export type StoredDocument = {
  id: string;
  companyId: string;
  category: string;
  fiscalYear: string | null;
  title: string;
  fileName: string;
  filePath: string;
  fileSizeBytes: number;
  mimeType: string;
  sha256Hash: string;
  version: number;
  previousVersionId: string | null;
  isLatest: boolean;
  verificationStatus: DocumentVerificationStatus;
  verifiedBy: string | null;
  verifiedAt: string | null;
  rejectionReason: string | null;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
};

type DocumentIndex = {
  documents: StoredDocument[];
};

function nowIso() {
  return new Date().toISOString();
}

function normalizeForKey(value: string) {
  return value.trim().toLowerCase();
}

async function ensureStoreReady() {
  await mkdir(FILES_DIR, { recursive: true });

  try {
    await stat(INDEX_FILE);
  } catch {
    const empty: DocumentIndex = { documents: [] };
    await writeFile(INDEX_FILE, JSON.stringify(empty, null, 2), 'utf8');
  }
}

async function readIndex(): Promise<DocumentIndex> {
  await ensureStoreReady();
  const raw = await readFile(INDEX_FILE, 'utf8');

  try {
    const parsed = JSON.parse(raw) as DocumentIndex;
    if (!Array.isArray(parsed.documents)) {
      return { documents: [] };
    }
    return parsed;
  } catch {
    return { documents: [] };
  }
}

async function writeIndex(index: DocumentIndex) {
  const tempFile = `${INDEX_FILE}.${randomUUID()}.tmp`;
  await writeFile(tempFile, JSON.stringify(index, null, 2), 'utf8');
  await rename(tempFile, INDEX_FILE);
}

export async function computeSha256(buffer: Uint8Array) {
  const normalized = new Uint8Array(buffer.byteLength);
  normalized.set(buffer);
  const digest = await crypto.subtle.digest('SHA-256', normalized);
  return Buffer.from(digest).toString('hex');
}

export function buildObjectKey(input: {
  companyId: string;
  category: string;
  fiscalYear: string | null;
  fileName: string;
}) {
  const safeName = input.fileName.replace(/[\\/:*?"<>|]+/g, '_').trim();
  const yearSegment = input.fiscalYear?.trim() || 'undated';
  return path.join(input.companyId, input.category, yearSegment, `${Date.now()}-${safeName}`);
}

export async function saveDocumentBinary(objectKey: string, bytes: Buffer) {
  const fullPath = path.join(FILES_DIR, objectKey);
  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, bytes);
  return fullPath;
}

export async function readDocumentBinary(objectKey: string) {
  const fullPath = path.join(FILES_DIR, objectKey);
  return readFile(fullPath);
}

export async function listCompanyDocuments(companyId: string, filters: {
  category?: string;
  fiscalYear?: string;
  status?: DocumentVerificationStatus;
}) {
  const index = await readIndex();

  return index.documents
    .filter((doc) => doc.companyId === companyId)
    .filter((doc) => !filters.category || doc.category === filters.category)
    .filter((doc) => !filters.fiscalYear || doc.fiscalYear === filters.fiscalYear)
    .filter((doc) => !filters.status || doc.verificationStatus === filters.status)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function getDocumentById(companyId: string, documentId: string) {
  const index = await readIndex();
  return index.documents.find((doc) => doc.companyId === companyId && doc.id === documentId) ?? null;
}

export async function getDocumentVersions(companyId: string, documentId: string) {
  const index = await readIndex();
  const current = index.documents.find((doc) => doc.companyId === companyId && doc.id === documentId);

  if (!current) {
    return [];
  }

  const versionKey = [
    normalizeForKey(current.companyId),
    normalizeForKey(current.category),
    normalizeForKey(current.fiscalYear ?? ''),
    normalizeForKey(current.title)
  ].join('::');

  return index.documents
    .filter((doc) => {
      const docKey = [
        normalizeForKey(doc.companyId),
        normalizeForKey(doc.category),
        normalizeForKey(doc.fiscalYear ?? ''),
        normalizeForKey(doc.title)
      ].join('::');
      return docKey === versionKey;
    })
    .sort((a, b) => b.version - a.version);
}

export async function createDocument(input: {
  companyId: string;
  category: string;
  fiscalYear: string | null;
  title: string;
  fileName: string;
  filePath: string;
  fileSizeBytes: number;
  mimeType: string;
  sha256Hash: string;
  uploadedBy: string;
}) {
  const index = await readIndex();
  const now = nowIso();

  const sameSeries = index.documents
    .filter((doc) => doc.companyId === input.companyId)
    .filter((doc) => normalizeForKey(doc.category) === normalizeForKey(input.category))
    .filter((doc) => normalizeForKey(doc.fiscalYear ?? '') === normalizeForKey(input.fiscalYear ?? ''))
    .filter((doc) => normalizeForKey(doc.title) === normalizeForKey(input.title));

  const previousLatest = sameSeries.find((doc) => doc.isLatest) ?? null;
  const version = (previousLatest?.version ?? 0) + 1;

  if (previousLatest) {
    previousLatest.isLatest = false;
    previousLatest.updatedAt = now;
  }

  const created: StoredDocument = {
    id: randomUUID(),
    companyId: input.companyId,
    category: input.category,
    fiscalYear: input.fiscalYear,
    title: input.title,
    fileName: input.fileName,
    filePath: input.filePath,
    fileSizeBytes: input.fileSizeBytes,
    mimeType: input.mimeType,
    sha256Hash: input.sha256Hash,
    version,
    previousVersionId: previousLatest?.id ?? null,
    isLatest: true,
    verificationStatus: 'uploaded',
    verifiedBy: null,
    verifiedAt: null,
    rejectionReason: null,
    uploadedBy: input.uploadedBy,
    createdAt: now,
    updatedAt: now
  };

  index.documents.push(created);
  await writeIndex(index);
  return created;
}

export async function updateDocumentStatus(input: {
  companyId: string;
  documentId: string;
  status: DocumentVerificationStatus;
  verifiedBy?: string;
  rejectionReason?: string | null;
}) {
  const index = await readIndex();
  const target = index.documents.find((doc) => doc.companyId === input.companyId && doc.id === input.documentId);

  if (!target) {
    return null;
  }

  target.verificationStatus = input.status;
  target.updatedAt = nowIso();

  if (input.status === 'verified') {
    target.verifiedAt = nowIso();
    target.verifiedBy = input.verifiedBy ?? 'system';
    target.rejectionReason = null;
  }

  if (input.status === 'rejected') {
    target.rejectionReason = input.rejectionReason ?? 'Rejected by reviewer';
    target.verifiedAt = null;
    target.verifiedBy = null;
  }

  await writeIndex(index);
  return target;
}

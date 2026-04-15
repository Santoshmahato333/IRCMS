import { randomUUID } from 'crypto';
import { mkdir, readFile, rename, stat, writeFile } from 'fs/promises';
import path from 'path';

const ROOT_DIR = path.resolve(process.cwd(), '.storage');
const REPORTS_DIR = path.join(ROOT_DIR, 'reports');
const INDEX_FILE = path.join(ROOT_DIR, 'reports-index.json');

export type ReportStatus = 'queued' | 'processing' | 'completed' | 'failed';

export type StoredReport = {
  id: string;
  companyId: string;
  reportType: string;
  fiscalYears: string[];
  includeCharts: boolean;
  status: ReportStatus;
  fileName: string | null;
  filePath: string | null;
  mimeType: string | null;
  error: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
};

type ReportIndex = {
  reports: StoredReport[];
};

function nowIso() {
  return new Date().toISOString();
}

async function ensureStoreReady() {
  await mkdir(REPORTS_DIR, { recursive: true });

  try {
    await stat(INDEX_FILE);
  } catch {
    const empty: ReportIndex = { reports: [] };
    await writeFile(INDEX_FILE, JSON.stringify(empty, null, 2), 'utf8');
  }
}

async function readIndex(): Promise<ReportIndex> {
  await ensureStoreReady();
  const raw = await readFile(INDEX_FILE, 'utf8');

  try {
    const parsed = JSON.parse(raw) as ReportIndex;
    return Array.isArray(parsed.reports) ? parsed : { reports: [] };
  } catch {
    return { reports: [] };
  }
}

async function writeIndex(index: ReportIndex) {
  const tmp = `${INDEX_FILE}.${randomUUID()}.tmp`;
  await writeFile(tmp, JSON.stringify(index, null, 2), 'utf8');
  await rename(tmp, INDEX_FILE);
}

function safeFileSegment(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'report';
}

export async function createReportJob(input: {
  companyId: string;
  reportType: string;
  fiscalYears: string[];
  includeCharts: boolean;
  createdBy: string;
}) {
  const index = await readIndex();
  const now = nowIso();

  const report: StoredReport = {
    id: randomUUID(),
    companyId: input.companyId,
    reportType: input.reportType,
    fiscalYears: input.fiscalYears,
    includeCharts: input.includeCharts,
    status: 'queued',
    fileName: null,
    filePath: null,
    mimeType: null,
    error: null,
    createdBy: input.createdBy,
    createdAt: now,
    updatedAt: now,
    completedAt: null
  };

  index.reports.push(report);
  await writeIndex(index);
  return report;
}

export async function updateReportJob(reportId: string, companyId: string, patch: Partial<StoredReport>) {
  const index = await readIndex();
  const target = index.reports.find((report) => report.id === reportId && report.companyId === companyId);

  if (!target) {
    return null;
  }

  Object.assign(target, patch, { updatedAt: nowIso() });
  await writeIndex(index);
  return target;
}

export async function getReportById(companyId: string, reportId: string) {
  const index = await readIndex();
  return index.reports.find((report) => report.companyId === companyId && report.id === reportId) ?? null;
}

export async function listReports(companyId: string, status?: ReportStatus) {
  const index = await readIndex();

  return index.reports
    .filter((report) => report.companyId === companyId)
    .filter((report) => !status || report.status === status)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function saveReportArtifact(input: {
  companyId: string;
  reportId: string;
  reportType: string;
  content: string;
}) {
  const fileName = `${safeFileSegment(input.reportType)}-${input.reportId}.txt`;
  const objectKey = path.join(input.companyId, input.reportId, fileName);
  const fullPath = path.join(REPORTS_DIR, objectKey);

  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, input.content, 'utf8');

  return {
    fileName,
    filePath: objectKey.replace(/\\/g, '/'),
    mimeType: 'text/plain; charset=utf-8'
  };
}

export async function readReportArtifact(filePath: string) {
  const fullPath = path.join(REPORTS_DIR, filePath);
  return readFile(fullPath);
}

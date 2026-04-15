import { logAudit } from '@/lib/audit';
import {
  buildObjectKey,
  computeSha256,
  createDocument,
  listCompanyDocuments,
  saveDocumentBinary
} from '@/lib/document-store';
import { enforceMutationSecurity } from '@/lib/security/request';

export const runtime = 'nodejs';

type RouteContext = {
  params: { id: string };
};

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg'
]);

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

export async function GET(request: Request, { params }: RouteContext) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') ?? undefined;
  const fiscalYear = searchParams.get('fiscal_year') ?? undefined;
  const status = searchParams.get('status') as 'uploaded' | 'under_review' | 'verified' | 'rejected' | null;

  const documents = await listCompanyDocuments(params.id, {
    category,
    fiscalYear,
    status: status ?? undefined
  });

  return Response.json({ companyId: params.id, documents }, { status: 200 });
}

export async function POST(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'documents:upload', 25, 60_000);
  if (guarded) {
    return guarded;
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return Response.json({ message: 'Invalid multipart form data.' }, { status: 400 });
  }

  const file = formData.get('file');
  const category = String(formData.get('category') ?? '').trim();
  const fiscalYearRaw = String(formData.get('fiscal_year') ?? '').trim();
  const title = String(formData.get('title') ?? '').trim();

  if (!(file instanceof File)) {
    return Response.json({ message: 'file is required.' }, { status: 400 });
  }

  if (!category) {
    return Response.json({ message: 'category is required.' }, { status: 400 });
  }

  if (!title) {
    return Response.json({ message: 'title is required.' }, { status: 400 });
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return Response.json({ message: 'Unsupported file type.' }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return Response.json({ message: 'File size exceeds 25MB limit.' }, { status: 400 });
  }

  const fileBuffer = Buffer.from(await file.arrayBuffer());
  const sha256Hash = await computeSha256(fileBuffer);
  const fiscalYear = fiscalYearRaw || null;
  const objectKey = buildObjectKey({
    companyId: params.id,
    category,
    fiscalYear,
    fileName: file.name
  });

  await saveDocumentBinary(objectKey, fileBuffer);

  const document = await createDocument({
    companyId: params.id,
    category,
    fiscalYear,
    title,
    fileName: file.name,
    filePath: objectKey.replace(/\\/g, '/'),
    fileSizeBytes: file.size,
    mimeType: file.type,
    sha256Hash,
    uploadedBy: 'demo-user'
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'document.upload',
    entityType: 'document',
    entityId: document.id,
    changes: {
      status: { before: null, after: document.verificationStatus },
      version: { before: null, after: document.version }
    }
  });

  return Response.json({ companyId: params.id, document }, { status: 201 });
}
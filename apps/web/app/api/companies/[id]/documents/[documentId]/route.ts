import { getDocumentById, getDocumentVersions } from '@/lib/document-store';

type RouteContext = {
  params: { id: string; documentId: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const document = await getDocumentById(params.id, params.documentId);
  if (!document) {
    return Response.json({ message: 'Document not found.' }, { status: 404 });
  }

  const versions = await getDocumentVersions(params.id, params.documentId);

  return Response.json({
    companyId: params.id,
    document,
    versions
  }, { status: 200 });
}
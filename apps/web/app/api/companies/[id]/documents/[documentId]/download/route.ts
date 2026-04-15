import { computeSha256, getDocumentById, readDocumentBinary } from '@/lib/document-store';

export const runtime = 'nodejs';

type RouteContext = {
  params: { id: string; documentId: string };
};

function contentDisposition(fileName: string) {
  const safe = fileName.replace(/[\r\n"]/g, '_');
  return `attachment; filename="${safe}"`;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const document = await getDocumentById(params.id, params.documentId);
  if (!document) {
    return Response.json({ message: 'Document not found.' }, { status: 404 });
  }

  let bytes: Buffer;
  try {
    bytes = await readDocumentBinary(document.filePath);
  } catch {
    return Response.json({ message: 'Document file not found in storage.' }, { status: 404 });
  }

  const actualHash = await computeSha256(bytes);
  if (actualHash !== document.sha256Hash) {
    return Response.json({ message: 'Document integrity check failed.' }, { status: 409 });
  }

  return new Response(new Uint8Array(bytes), {
    status: 200,
    headers: {
      'content-type': document.mimeType,
      'content-length': String(bytes.byteLength),
      'content-disposition': contentDisposition(document.fileName),
      'x-document-sha256': document.sha256Hash
    }
  });
}
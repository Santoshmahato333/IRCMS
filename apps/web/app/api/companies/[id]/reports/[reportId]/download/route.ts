import { enforcePermission } from '@/lib/auth/request-permissions';
import { getReportById, readReportArtifact } from '@/lib/report-store';

export const runtime = 'nodejs';

type RouteContext = {
  params: { id: string; reportId: string };
};

function contentDisposition(fileName: string) {
  const safe = fileName.replace(/[\r\n"]/g, '_');
  return `attachment; filename="${safe}"`;
}

export async function GET(request: Request, { params }: RouteContext) {
  const permission = await enforcePermission(request, 'report:generate');
  if (!permission.ok) {
    return permission.response;
  }

  const report = await getReportById(params.id, params.reportId);
  if (!report) {
    return Response.json({ message: 'Report not found.' }, { status: 404 });
  }

  if (report.status !== 'completed' || !report.filePath || !report.fileName || !report.mimeType) {
    return Response.json({ message: 'Report is not ready for download.' }, { status: 409 });
  }

  let content: Buffer;
  try {
    content = await readReportArtifact(report.filePath);
  } catch {
    return Response.json({ message: 'Report artifact is missing.' }, { status: 404 });
  }

  return new Response(new Uint8Array(content), {
    status: 200,
    headers: {
      'content-type': report.mimeType,
      'content-length': String(content.byteLength),
      'content-disposition': contentDisposition(report.fileName)
    }
  });
}

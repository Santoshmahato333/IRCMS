import { enforcePermission } from '@/lib/auth/request-permissions';
import { getReportById } from '@/lib/report-store';

type RouteContext = {
  params: { id: string; reportId: string };
};

export async function GET(request: Request, { params }: RouteContext) {
  const permission = await enforcePermission(request, 'report:generate');
  if (!permission.ok) {
    return permission.response;
  }

  const report = await getReportById(params.id, params.reportId);
  if (!report) {
    return Response.json({ message: 'Report not found.' }, { status: 404 });
  }

  return Response.json({
    report,
    downloadUrl: report.filePath ? `/api/companies/${params.id}/reports/${params.reportId}/download` : null
  }, { status: 200 });
}

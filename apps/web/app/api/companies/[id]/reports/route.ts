import { enforcePermission } from '@/lib/auth/request-permissions';
import { listReports } from '@/lib/report-store';

type RouteContext = {
  params: { id: string };
};

export async function GET(request: Request, { params }: RouteContext) {
  const permission = await enforcePermission(request, 'report:generate');
  if (!permission.ok) {
    return permission.response;
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') as 'queued' | 'processing' | 'completed' | 'failed' | null;

  const reports = await listReports(params.id, status ?? undefined);

  return Response.json({ reports }, { status: 200 });
}

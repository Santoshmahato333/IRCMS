import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; expertId: string; ddId: string };
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'expert:dd_task_update', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as { status?: string } | null;

  const ddTask = await prisma.expertDDTask.updateMany({
    where: { id: params.ddId, expertAppointment: { companyId: params.id, id: params.expertId } },
    data: { ...(body?.status ? { status: body.status } : {}) }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'expert.dd_task.update',
    entityType: 'expert_dd_task',
    entityId: params.ddId,
    changes: {
      status: { before: null, after: body?.status ?? null }
    }
  });

  return Response.json({ ddTask }, { status: 200 });
}
import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; expertId: string };
};

export async function PATCH(_request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(_request, 'expert:extend', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  await prisma.expertAppointment.updateMany({
    where: { companyId: params.id, id: params.expertId },
    data: { status: 'active' }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'expert.extend',
    entityType: 'expert_appointment',
    entityId: params.expertId,
    changes: {
      status: { before: 'appointed', after: 'active' }
    }
  });

  return Response.json({ message: 'Extension requested.' }, { status: 200 });
}
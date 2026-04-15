import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; expertId: string };
};

export async function PATCH(_request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(_request, 'expert:appoint', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  await prisma.expertAppointment.updateMany({
    where: { companyId: params.id, id: params.expertId },
    data: { status: 'appointed', appointedAt: new Date() }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'expert.appoint',
    entityType: 'expert_appointment',
    entityId: params.expertId,
    changes: {
      status: { before: 'nominated', after: 'appointed' }
    }
  });

  return Response.json({ message: 'Expert appointed.' }, { status: 200 });
}
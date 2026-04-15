import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; expertId: string };
};

export async function POST(_request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(_request, 'expert:submit_report', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  await prisma.expertAppointment.updateMany({
    where: { companyId: params.id, id: params.expertId },
    data: { status: 'report_submitted' }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'expert.submit_report',
    entityType: 'expert_appointment',
    entityId: params.expertId,
    changes: {
      status: { before: 'active', after: 'report_submitted' }
    }
  });

  return Response.json({ message: 'Expert report submitted.' }, { status: 200 });
}
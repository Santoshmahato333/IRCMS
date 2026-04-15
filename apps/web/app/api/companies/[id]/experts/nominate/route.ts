import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string };
};

export async function POST(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'expert:nominate', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as { name?: string; nominationRank?: number } | null;

  if (!body?.name) {
    return Response.json({ message: 'Expert name is required.' }, { status: 400 });
  }

  const expert = await prisma.expertAppointment.create({
    data: {
      companyId: params.id,
      name: body.name,
      nominationRank: body.nominationRank ?? 1
    }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'expert.nominate',
    entityType: 'expert_appointment',
    entityId: expert.id,
    changes: {
      name: { before: null, after: expert.name },
      nominationRank: { before: null, after: expert.nominationRank }
    }
  });

  return Response.json({ expert }, { status: 201 });
}
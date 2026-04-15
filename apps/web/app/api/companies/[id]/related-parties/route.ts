import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const relatedParties = await prisma.relatedParty.findMany({
    where: { companyId: params.id },
    orderBy: { createdAt: 'desc' }
  });

  return Response.json({ relatedParties }, { status: 200 });
}

export async function POST(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'related_party:create', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    name?: string;
    relationship?:
      | 'director'
      | 'shareholder'
      | 'family_member'
      | 'subsidiary'
      | 'associate'
      | 'key_management'
      | 'jv';
  } | null;

  if (!body?.name || !body.relationship) {
    return Response.json({ message: 'Name and relationship are required.' }, { status: 400 });
  }

  const relatedParty = await prisma.relatedParty.create({
    data: {
      companyId: params.id,
      name: body.name,
      relationship: body.relationship
    }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'related_party.create',
    entityType: 'related_party',
    entityId: relatedParty.id,
    changes: {
      name: { before: null, after: relatedParty.name },
      relationship: { before: null, after: relatedParty.relationship }
    }
  });

  return Response.json({ relatedParty }, { status: 201 });
}
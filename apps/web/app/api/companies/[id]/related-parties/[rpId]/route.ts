import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; rpId: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const relatedParty = await prisma.relatedParty.findFirst({
    where: { companyId: params.id, id: params.rpId }
  });

  if (!relatedParty) {
    return Response.json({ message: 'Related party not found.' }, { status: 404 });
  }

  return Response.json({ relatedParty }, { status: 200 });
}

export async function PUT(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'related_party:update', 100, 60_000);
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

  const relatedParty = await prisma.relatedParty.updateMany({
    where: { companyId: params.id, id: params.rpId },
    data: {
      ...(body?.name ? { name: body.name } : {}),
      ...(body?.relationship ? { relationship: body.relationship } : {})
    }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'related_party.update',
    entityType: 'related_party',
    entityId: params.rpId,
    changes: {
      name: { before: null, after: body?.name ?? null },
      relationship: { before: null, after: body?.relationship ?? null }
    }
  });

  return Response.json({ relatedParty }, { status: 200 });
}
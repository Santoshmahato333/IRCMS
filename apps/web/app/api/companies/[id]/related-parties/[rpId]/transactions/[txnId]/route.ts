import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; rpId: string; txnId: string };
};

export async function PUT(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'related_party:transaction_update', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    amount?: number;
    nature?: string;
    armLengthVerified?: boolean;
  } | null;

  const transaction = await prisma.relatedPartyTransaction.updateMany({
    where: { companyId: params.id, relatedPartyId: params.rpId, id: params.txnId },
    data: {
      ...(body?.amount !== undefined ? { amount: body.amount } : {}),
      ...(body?.nature !== undefined ? { nature: body.nature } : {}),
      ...(body?.armLengthVerified !== undefined ? { armLengthVerified: body.armLengthVerified } : {})
    }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'related_party.transaction.update',
    entityType: 'related_party_transaction',
    entityId: params.txnId,
    changes: {
      amount: { before: null, after: body?.amount ?? null },
      armLengthVerified: { before: null, after: body?.armLengthVerified ?? null }
    }
  });

  return Response.json({ transaction }, { status: 200 });
}
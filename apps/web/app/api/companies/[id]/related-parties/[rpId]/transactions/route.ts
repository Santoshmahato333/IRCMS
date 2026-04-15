import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; rpId: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const transactions = await prisma.relatedPartyTransaction.findMany({
    where: { companyId: params.id, relatedPartyId: params.rpId },
    orderBy: { createdAt: 'desc' }
  });

  return Response.json({ transactions }, { status: 200 });
}

export async function POST(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'related_party:transaction_create', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    fiscalYear?: string;
    transactionType?:
      | 'revenue'
      | 'expense'
      | 'asset_purchase'
      | 'asset_sale'
      | 'loan_given'
      | 'loan_taken'
      | 'project_cost'
      | 'service'
      | 'rent'
      | 'interest';
    amount?: number;
  } | null;

  if (!body?.fiscalYear || !body.transactionType || body.amount === undefined) {
    return Response.json({ message: 'Fiscal year, type, and amount are required.' }, { status: 400 });
  }

  const transaction = await prisma.relatedPartyTransaction.create({
    data: {
      companyId: params.id,
      relatedPartyId: params.rpId,
      fiscalYear: body.fiscalYear,
      transactionType: body.transactionType,
      amount: body.amount
    }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'related_party.transaction.create',
    entityType: 'related_party_transaction',
    entityId: transaction.id,
    changes: {
      amount: { before: null, after: transaction.amount },
      transactionType: { before: null, after: transaction.transactionType }
    }
  });

  return Response.json({ transaction }, { status: 201 });
}
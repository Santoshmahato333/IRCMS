import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const financialData = await prisma.financialData.findMany({
    where: { companyId: params.id },
    orderBy: { fiscalYear: 'desc' }
  });

  return NextResponse.json({ financialData }, { status: 200 });
}

export async function POST(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'financial:create', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    fiscalYear?: string;
    periodType?: 'audited' | 'interim_unaudited';
    salesRevenue?: number;
    totalAssets?: number;
    netWorth?: number;
    notes?: string;
  } | null;

  if (!body?.fiscalYear || !body.periodType) {
    return NextResponse.json({ message: 'Fiscal year and period type are required.' }, { status: 400 });
  }

  const financialRecord = await prisma.financialData.create({
    data: {
      companyId: params.id,
      fiscalYear: body.fiscalYear,
      periodType: body.periodType,
      salesRevenue: body.salesRevenue,
      totalAssets: body.totalAssets,
      netWorth: body.netWorth,
      notes: body.notes
    }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'financial_data.create',
    entityType: 'financial_data',
    entityId: financialRecord.id,
    changes: {
      fiscalYear: { before: null, after: financialRecord.fiscalYear },
      periodType: { before: null, after: financialRecord.periodType }
    }
  });

  return NextResponse.json({ financialRecord }, { status: 201 });
}
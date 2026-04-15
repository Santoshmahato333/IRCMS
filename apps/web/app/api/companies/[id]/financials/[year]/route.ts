import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; year: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const financialData = await prisma.financialData.findMany({
    where: { companyId: params.id, fiscalYear: params.year }
  });

  return NextResponse.json({ financialData }, { status: 200 });
}

export async function PUT(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'financial:update', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    periodType?: 'audited' | 'interim_unaudited';
    salesRevenue?: number;
    totalAssets?: number;
    netWorth?: number;
    notes?: string;
    isVerified?: boolean;
  } | null;

  const financialRecord = await prisma.financialData.updateMany({
    where: { companyId: params.id, fiscalYear: params.year },
    data: {
      ...(body?.periodType ? { periodType: body.periodType } : {}),
      ...(body?.salesRevenue !== undefined ? { salesRevenue: body.salesRevenue } : {}),
      ...(body?.totalAssets !== undefined ? { totalAssets: body.totalAssets } : {}),
      ...(body?.netWorth !== undefined ? { netWorth: body.netWorth } : {}),
      ...(body?.notes !== undefined ? { notes: body.notes } : {}),
      ...(body?.isVerified !== undefined ? { isVerified: body.isVerified } : {})
    }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'financial_data.update',
    entityType: 'financial_data',
    entityId: params.year,
    changes: {
      fiscalYear: { before: params.year, after: params.year }
    }
  });

  return NextResponse.json({ financialRecord }, { status: 200 });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  await prisma.financialData.deleteMany({
    where: { companyId: params.id, fiscalYear: params.year }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'financial_data.delete',
    entityType: 'financial_data',
    entityId: params.year,
    changes: {
      fiscalYear: { before: params.year, after: null }
    }
  });

  return NextResponse.json({ message: 'Financial record deleted.' }, { status: 200 });
}
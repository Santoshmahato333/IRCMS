import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; year: string };
};

export async function POST(_request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(_request, 'financial:verify', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  await prisma.financialData.updateMany({
    where: { companyId: params.id, fiscalYear: params.year },
    data: {
      isVerified: true,
      verifiedAt: new Date()
    }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'financial_data.verify',
    entityType: 'financial_data',
    entityId: params.year,
    changes: {
      isVerified: { before: false, after: true }
    }
  });

  return NextResponse.json({ message: 'Financial record verified.' }, { status: 200 });
}
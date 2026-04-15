import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string };
};

export async function POST(_request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(_request, 'risk_flag:evaluate', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const rules = await prisma.riskRule.findMany({
    where: { companyId: params.id }
  });

  return NextResponse.json({ evaluatedRules: rules.length }, { status: 200 });
}
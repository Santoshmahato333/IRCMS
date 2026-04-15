import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import { enforcePermission } from '@/lib/auth/request-permissions';

type RouteContext = {
  params: { id: string };
};

export async function GET(request: Request, { params }: RouteContext) {
  const permission = await enforcePermission(request, 'risk_flag:read');
  if (!permission.ok) {
    return permission.response;
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') ?? undefined;
  const severity = searchParams.get('severity') ?? undefined;

  const riskFlags = await prisma.riskFlag.findMany({
    where: {
      companyId: params.id,
      ...(status ? { status: status as 'open' | 'acknowledged' | 'in_progress' | 'resolved' | 'verified' } : {}),
      ...(severity ? { severity: severity as 'critical' | 'high' | 'medium' | 'low' } : {})
    },
    include: { rule: true },
    orderBy: { lastUpdatedAt: 'desc' }
  });

  return NextResponse.json({ riskFlags }, { status: 200 });
}
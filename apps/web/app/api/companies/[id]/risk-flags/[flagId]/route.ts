import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforcePermission } from '@/lib/auth/request-permissions';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; flagId: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const riskFlag = await prisma.riskFlag.findFirst({
    where: { companyId: params.id, id: params.flagId },
    include: { rule: true }
  });

  if (!riskFlag) {
    return NextResponse.json({ message: 'Risk flag not found.' }, { status: 404 });
  }

  return NextResponse.json({ riskFlag }, { status: 200 });
}

function canTransition(current: 'open' | 'acknowledged' | 'in_progress' | 'resolved' | 'verified', next: 'open' | 'acknowledged' | 'in_progress' | 'resolved' | 'verified') {
  if (current === next) {
    return true;
  }

  if (current === 'open' && next === 'acknowledged') {
    return true;
  }

  if (current === 'acknowledged' && (next === 'in_progress' || next === 'resolved')) {
    return true;
  }

  if (current === 'in_progress' && next === 'resolved') {
    return true;
  }

  if (current === 'resolved' && (next === 'verified' || next === 'in_progress')) {
    return true;
  }

  return false;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const permission = await enforcePermission(request, 'risk_flag:verify');
  if (!permission.ok) {
    return permission.response;
  }

  const guarded = enforceMutationSecurity(request, 'risk_flag:transition', 80, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    status?: 'open' | 'acknowledged' | 'in_progress' | 'resolved' | 'verified';
  } | null;

  if (!body?.status) {
    return NextResponse.json({ message: 'status is required.' }, { status: 400 });
  }

  const existing = await prisma.riskFlag.findFirst({
    where: { companyId: params.id, id: params.flagId },
    include: { rule: true }
  });

  if (!existing) {
    return NextResponse.json({ message: 'Risk flag not found.' }, { status: 404 });
  }

  if (!canTransition(existing.status, body.status)) {
    return NextResponse.json({
      message: `Invalid transition: ${existing.status} -> ${body.status}`
    }, { status: 409 });
  }

  const updated = await prisma.riskFlag.update({
    where: { id: params.flagId },
    data: {
      status: body.status,
      lastUpdatedAt: new Date()
    },
    include: { rule: true }
  });

  await logAudit({
    companyId: params.id,
    userId: permission.auth.userId,
    userEmail: 'manager@example.com',
    action: 'risk_flag.transition',
    entityType: 'risk_flag',
    entityId: updated.id,
    changes: {
      status: { before: existing.status, after: updated.status }
    }
  });

  return NextResponse.json({ riskFlag: updated }, { status: 200 });
}
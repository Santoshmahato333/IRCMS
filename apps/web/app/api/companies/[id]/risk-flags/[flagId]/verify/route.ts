import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforcePermission } from '@/lib/auth/request-permissions';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; flagId: string };
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const permission = await enforcePermission(request, 'risk_flag:verify');
  if (!permission.ok) {
    return permission.response;
  }

  const guarded = enforceMutationSecurity(request, 'risk_flag:verify', 80, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    verified?: boolean;
    verification_notes?: string;
  } | null;

  if (typeof body?.verified !== 'boolean') {
    return NextResponse.json({ message: 'verified boolean is required.' }, { status: 400 });
  }

  const existing = await prisma.riskFlag.findFirst({
    where: { companyId: params.id, id: params.flagId },
    include: { rule: true }
  });

  if (!existing) {
    return NextResponse.json({ message: 'Risk flag not found.' }, { status: 404 });
  }

  if (existing.status !== 'resolved') {
    return NextResponse.json({
      message: 'Only resolved flags can be verified.'
    }, { status: 409 });
  }

  const nextStatus = body.verified ? 'verified' : 'in_progress';

  const updated = await prisma.riskFlag.update({
    where: { id: params.flagId },
    data: {
      status: nextStatus,
      lastUpdatedAt: new Date()
    },
    include: { rule: true }
  });

  await logAudit({
    companyId: params.id,
    userId: permission.auth.userId,
    userEmail: 'manager@example.com',
    action: 'risk_flag.verify',
    entityType: 'risk_flag',
    entityId: updated.id,
    changes: {
      status: { before: existing.status, after: updated.status },
      verification_notes: { before: null, after: body.verification_notes ?? null }
    }
  });

  return NextResponse.json({ riskFlag: updated }, { status: 200 });
}

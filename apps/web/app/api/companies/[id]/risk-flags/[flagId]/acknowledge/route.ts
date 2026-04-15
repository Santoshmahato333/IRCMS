import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforcePermission } from '@/lib/auth/request-permissions';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; flagId: string };
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const permission = await enforcePermission(request, 'risk_flag:acknowledge');
  if (!permission.ok) {
    return permission.response;
  }

  const guarded = enforceMutationSecurity(request, 'risk_flag:acknowledge', 80, 60_000);
  if (guarded) {
    return guarded;
  }

  const existing = await prisma.riskFlag.findFirst({
    where: { companyId: params.id, id: params.flagId },
    include: { rule: true }
  });

  if (!existing) {
    return NextResponse.json({ message: 'Risk flag not found.' }, { status: 404 });
  }

  if (existing.status !== 'open') {
    return NextResponse.json({ message: 'Only open flags can be acknowledged.' }, { status: 409 });
  }

  const updated = await prisma.riskFlag.update({
    where: { id: params.flagId },
    data: {
      status: 'acknowledged',
      lastUpdatedAt: new Date()
    },
    include: { rule: true }
  });

  await logAudit({
    companyId: params.id,
    userId: permission.auth.userId,
    userEmail: 'manager@example.com',
    action: 'risk_flag.acknowledge',
    entityType: 'risk_flag',
    entityId: updated.id,
    changes: {
      status: { before: existing.status, after: updated.status }
    }
  });

  return NextResponse.json({ riskFlag: updated }, { status: 200 });
}

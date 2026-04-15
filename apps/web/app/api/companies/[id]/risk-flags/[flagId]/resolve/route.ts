import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforcePermission } from '@/lib/auth/request-permissions';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; flagId: string };
};

export async function POST(request: Request, { params }: RouteContext) {
  const permission = await enforcePermission(request, 'risk_flag:resolve');
  if (!permission.ok) {
    return permission.response;
  }

  const guarded = enforceMutationSecurity(request, 'risk_flag:resolve', 80, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    resolution_notes?: string;
    resolution_doc_id?: string;
  } | null;

  if (!body?.resolution_notes?.trim() || !body?.resolution_doc_id?.trim()) {
    return NextResponse.json({
      message: 'resolution_notes and resolution_doc_id are required.'
    }, { status: 400 });
  }

  const existing = await prisma.riskFlag.findFirst({
    where: { companyId: params.id, id: params.flagId },
    include: { rule: true }
  });

  if (!existing) {
    return NextResponse.json({ message: 'Risk flag not found.' }, { status: 404 });
  }

  if (existing.status !== 'acknowledged' && existing.status !== 'in_progress') {
    return NextResponse.json({
      message: 'Flag must be acknowledged or in_progress to resolve.'
    }, { status: 409 });
  }

  const updated = await prisma.riskFlag.update({
    where: { id: params.flagId },
    data: {
      status: 'resolved',
      lastUpdatedAt: new Date()
    },
    include: { rule: true }
  });

  await logAudit({
    companyId: params.id,
    userId: permission.auth.userId,
    userEmail: 'manager@example.com',
    action: 'risk_flag.resolve',
    entityType: 'risk_flag',
    entityId: updated.id,
    changes: {
      status: { before: existing.status, after: updated.status },
      resolution_notes: { before: null, after: body.resolution_notes },
      resolution_doc_id: { before: null, after: body.resolution_doc_id }
    }
  });

  return NextResponse.json({ riskFlag: updated }, { status: 200 });
}

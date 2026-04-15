import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; itemId: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const checklistInstance = await prisma.checklistInstance.findFirst({
    where: { companyId: params.id, id: params.itemId },
    include: { template: true }
  });

  if (!checklistInstance) {
    return NextResponse.json({ message: 'Checklist item not found.' }, { status: 404 });
  }

  return NextResponse.json({ checklistInstance }, { status: 200 });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'checklist:update', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    status?: 'pass' | 'fail' | 'partial' | 'pending' | 'not_applicable';
    notes?: string;
  } | null;

  const checklistInstance = await prisma.checklistInstance.updateMany({
    where: { companyId: params.id, id: params.itemId },
    data: {
      ...(body?.status ? { status: body.status } : {}),
      ...(body?.notes !== undefined ? { notes: body.notes } : {})
    }
  });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'checklist.update',
    entityType: 'checklist_instance',
    entityId: params.itemId,
    changes: {
      status: { before: null, after: body?.status ?? null },
      notes: { before: null, after: body?.notes ?? null }
    }
  });

  return NextResponse.json({ checklistInstance }, { status: 200 });
}
import { prisma } from '@ircms/db';
import { enforceMutationSecurity } from '@/lib/security/request';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  const notifications = await prisma.notification.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10
  });

  return Response.json({ notifications }, { status: 200 });
}

export async function POST(request: Request) {
  const guarded = enforceMutationSecurity(request, 'notification:create', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    userId?: string;
    type?:
      | 'flag_triggered'
      | 'flag_critical'
      | 'task_overdue'
      | 'task_escalated'
      | 'expert_deadline_warning'
      | 'expert_overdue'
      | 'document_verified'
      | 'document_rejected'
      | 'score_changed'
      | 'disqualification';
    title?: string;
    body?: string;
  } | null;

  if (!body?.userId || !body.type || !body.title) {
    return Response.json({ message: 'userId, type, and title are required.' }, { status: 400 });
  }

  const notification = await prisma.notification.create({
    data: {
      userId: body.userId,
      type: body.type,
      title: body.title,
      body: body.body
    }
  });

  await logAudit({
    userId: body.userId,
    userEmail: 'manager@example.com',
    action: 'notification.create',
    entityType: 'notification',
    entityId: notification.id,
    changes: {
      title: { before: null, after: notification.title },
      type: { before: null, after: notification.type }
    }
  });

  return Response.json({ notification }, { status: 201 });
}
import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type RouteContext = {
  params: { id: string; taskId: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const comments = await prisma.taskComment.findMany({
    where: {
      task: {
        id: params.taskId,
        companyId: params.id
      }
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true
        }
      }
    },
    orderBy: { createdAt: 'asc' }
  });

  return Response.json({ comments }, { status: 200 });
}

export async function POST(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'task_comment:create', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as { userId?: string; body?: string } | null;

  if (!body?.body) {
    return Response.json({ message: 'Comment body is required.' }, { status: 400 });
  }

  const task = await prisma.task.findFirst({
    where: { id: params.taskId, companyId: params.id },
    select: { id: true, title: true }
  });

  if (!task) {
    return Response.json({ message: 'Task not found.' }, { status: 404 });
  }

  const comment = await prisma.taskComment.create({
    data: {
      taskId: task.id,
      userId: body.userId ?? 'demo-user',
      body: body.body
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true
        }
      }
    }
  });

  await logAudit({
    companyId: params.id,
    userId: body.userId ?? 'demo-user',
    userEmail: 'manager@example.com',
    action: 'task_comment.create',
    entityType: 'task_comment',
    entityId: comment.id,
    changes: {
      body: { before: null, after: comment.body }
    }
  });

  return Response.json({ comment }, { status: 201 });
}
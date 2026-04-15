import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type RouteContext = {
  params: { id: string; taskId: string };
};

const taskInclude = {
  assignee: {
    select: {
      id: true,
      fullName: true,
      email: true
    }
  },
  comments: {
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true
        }
      }
    },
    orderBy: { createdAt: 'asc' as const }
  }
};

async function loadTask(companyId: string, taskId: string) {
  return prisma.task.findFirst({
    where: { id: taskId, companyId },
    include: taskInclude
  });
}

export async function GET(_request: Request, { params }: RouteContext) {
  const task = await loadTask(params.id, params.taskId);

  if (!task) {
    return Response.json({ message: 'Task not found.' }, { status: 404 });
  }

  return Response.json({ task }, { status: 200 });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'task:update', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const task = await loadTask(params.id, params.taskId);

  if (!task) {
    return Response.json({ message: 'Task not found.' }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as {
    title?: string;
    description?: string | null;
    priority?: 'critical' | 'high' | 'medium' | 'low';
    status?: 'assigned' | 'in_progress' | 'review' | 'blocked' | 'done' | 'cancelled';
    dueDate?: string | null;
    assignedTo?: string | null;
  } | null;

  if (!body) {
    return Response.json({ message: 'No task data provided.' }, { status: 400 });
  }

  const dueDate = body.dueDate === undefined ? undefined : body.dueDate ? new Date(body.dueDate) : null;

  if (body.dueDate && Number.isNaN(dueDate?.getTime() ?? Number.NaN)) {
    return Response.json({ message: 'dueDate must be a valid ISO date string.' }, { status: 400 });
  }

  const completedAt = body.status === 'done' ? task.completedAt ?? new Date() : body.status ? null : undefined;

  const updatedTask = await prisma.task.update({
    where: { id: params.taskId },
    data: {
      title: body.title ?? undefined,
      description: body.description === undefined ? undefined : body.description,
      priority: body.priority ?? undefined,
      status: body.status ?? undefined,
      dueDate,
      assignedTo: body.assignedTo === undefined ? undefined : body.assignedTo,
      completedAt
    },
    include: taskInclude
  });

  await logAudit({
    companyId: params.id,
    userId: body.assignedTo ?? 'demo-user',
    userEmail: 'manager@example.com',
    action: 'task.update',
    entityType: 'task',
    entityId: updatedTask.id,
    changes: {
      title: { before: task.title, after: updatedTask.title },
      status: { before: task.status, after: updatedTask.status },
      priority: { before: task.priority, after: updatedTask.priority }
    }
  });

  return Response.json({ task: updatedTask }, { status: 200 });
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'task:delete', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const task = await loadTask(params.id, params.taskId);

  if (!task) {
    return Response.json({ message: 'Task not found.' }, { status: 404 });
  }

  await prisma.task.delete({ where: { id: params.taskId } });

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'task.delete',
    entityType: 'task',
    entityId: task.id,
    changes: {
      title: { before: task.title, after: null },
      status: { before: task.status, after: null }
    }
  });

  return Response.json({ message: 'Task deleted.' }, { status: 200 });
}
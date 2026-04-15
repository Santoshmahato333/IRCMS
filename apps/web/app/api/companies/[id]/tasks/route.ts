import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type RouteContext = {
  params: { id: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const tasks = await prisma.task.findMany({
    where: { companyId: params.id },
    include: {
      assignee: {
        select: {
          id: true,
          fullName: true,
          email: true
        }
      },
      comments: {
        select: {
          id: true
        }
      }
    },
    orderBy: [{ status: 'asc' }, { dueDate: 'asc' }, { createdAt: 'desc' }]
  });

  return Response.json({ tasks }, { status: 200 });
}

export async function POST(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'task:create', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    title?: string;
    description?: string;
    priority?: 'critical' | 'high' | 'medium' | 'low';
    status?: 'assigned' | 'in_progress' | 'review' | 'blocked' | 'done' | 'cancelled';
    dueDate?: string;
    assignedTo?: string | null;
  } | null;

  if (!body?.title) {
    return Response.json({ message: 'Task title is required.' }, { status: 400 });
  }

  const dueDate = body.dueDate ? new Date(body.dueDate) : null;

  if (body.dueDate && Number.isNaN(dueDate?.getTime() ?? Number.NaN)) {
    return Response.json({ message: 'dueDate must be a valid ISO date string.' }, { status: 400 });
  }

  const task = await prisma.task.create({
    data: {
      companyId: params.id,
      title: body.title,
      description: body.description,
      priority: body.priority ?? 'medium',
      status: body.status ?? 'assigned',
      dueDate: dueDate ?? undefined,
      assignedTo: body.assignedTo ?? undefined
    },
    include: {
      assignee: {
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
    userId: body.assignedTo ?? 'demo-user',
    userEmail: 'manager@example.com',
    action: 'task.create',
    entityType: 'task',
    entityId: task.id,
    changes: {
      title: { before: null, after: task.title },
      status: { before: null, after: task.status },
      priority: { before: null, after: task.priority }
    }
  });

  return Response.json({ task }, { status: 201 });
}
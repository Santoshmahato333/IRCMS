import { prisma } from '@ircms/db';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type TaskDetailPageProps = {
  params: { id: string };
};

function formatDate(value: Date | null) {
  return value ? value.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'No due date';
}

export default async function TaskDetailPage({ params }: TaskDetailPageProps) {
  const task = await prisma.task.findUnique({
    where: { id: params.id },
    include: {
      company: {
        select: {
          id: true,
          name: true
        }
      },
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
        orderBy: { createdAt: 'asc' }
      }
    }
  });

  if (!task) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Task not found</h1>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">The requested task record does not exist.</p>
        </div>
        <a href="/tasks" className="text-sm font-medium text-sky-700 hover:underline">
          Back to tasks
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-[hsl(var(--muted-foreground))]">Task detail</p>
        <h1 className="text-3xl font-semibold tracking-tight">{task.title}</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          {task.company.name} · {task.status} · {task.priority}
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[hsl(var(--muted-foreground))]">Owner</p>
            <p className="mt-1 text-sm font-medium">{task.assignee?.fullName ?? 'Unassigned'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[hsl(var(--muted-foreground))]">Due date</p>
            <p className="mt-1 text-sm font-medium">{formatDate(task.dueDate)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[hsl(var(--muted-foreground))]">Status</p>
            <p className="mt-1 text-sm font-medium capitalize">{task.status}</p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[hsl(var(--border))] p-4 text-sm text-[hsl(var(--muted-foreground))]">
          {task.description ?? 'No description was added for this task.'}
        </div>

        <div className="mt-6 space-y-4">
          <h2 className="text-lg font-semibold">Comments</h2>
          {task.comments.length > 0 ? (
            <div className="space-y-3">
              {task.comments.map((comment: (typeof task.comments)[number]) => (
                <div key={comment.id} className="rounded-xl border border-[hsl(var(--border))] p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium">{comment.user.fullName}</span>
                    <span className="text-xs text-[hsl(var(--muted-foreground))]">
                      {comment.createdAt.toLocaleString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <p className="mt-2 text-[hsl(var(--muted-foreground))]">{comment.body}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[hsl(var(--muted-foreground))]">No comments have been added yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
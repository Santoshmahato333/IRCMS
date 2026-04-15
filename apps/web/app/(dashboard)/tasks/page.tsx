import { prisma } from '@ircms/db';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function formatDate(value: Date | null) {
  return value ? value.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'No due date';
}

export default async function TasksPage() {
  const tasks = await prisma.task.findMany({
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
        select: {
          id: true
        }
      }
    },
    orderBy: [{ status: 'asc' }, { dueDate: 'asc' }, { createdAt: 'desc' }]
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Tasks</h1>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
            Company task register, due dates, owners, and discussion threads.
          </p>
        </div>
        <a
          href="/companies"
          className="rounded-lg border border-[hsl(var(--border))] px-4 py-2.5 text-sm font-semibold"
        >
          Back to companies
        </a>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="overflow-hidden rounded-xl border border-[hsl(var(--border))]">
          <table className="min-w-full divide-y divide-[hsl(var(--border))] text-sm">
            <thead className="bg-[hsl(var(--muted))] text-left text-[hsl(var(--muted-foreground))]">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Company</th>
                <th className="px-4 py-3 font-medium">Owner</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Due Date</th>
                <th className="px-4 py-3 font-medium">Comments</th>
                <th className="px-4 py-3 font-medium">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {tasks.map((task: (typeof tasks)[number]) => (
                <tr key={task.id} className="hover:bg-[hsl(var(--muted))]">
                  <td className="px-4 py-3 font-medium">{task.title}</td>
                  <td className="px-4 py-3">{task.company.name}</td>
                  <td className="px-4 py-3">{task.assignee?.fullName ?? 'Unassigned'}</td>
                  <td className="px-4 py-3 capitalize">{task.priority}</td>
                  <td className="px-4 py-3 capitalize">{task.status}</td>
                  <td className="px-4 py-3">{formatDate(task.dueDate)}</td>
                  <td className="px-4 py-3">{task.comments.length}</td>
                  <td className="px-4 py-3">
                    <a href={`/tasks/${task.id}`} className="font-medium text-sky-700 hover:underline">
                      View
                    </a>
                  </td>
                </tr>
              ))}
              {tasks.length === 0 ? (
                <tr>
                  <td className="px-4 py-8 text-center text-[hsl(var(--muted-foreground))]" colSpan={7}>
                    No tasks have been created yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
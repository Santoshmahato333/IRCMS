type ChecklistItemPageProps = {
  params: { id: string };
};

export default function ChecklistItemPage({ params }: ChecklistItemPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Checklist item {params.id}</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Detail drawer scaffolding for verification, evidence, and assignment.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Rule code</p>
            <p className="mt-1 font-medium">G-01</p>
          </div>
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Status</p>
            <p className="mt-1 font-medium">Pending</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button className="rounded-lg bg-[hsl(var(--primary))] px-4 py-2.5 text-sm font-semibold text-[hsl(var(--primary-foreground))]">
            Mark as pass
          </button>
          <button className="rounded-lg border border-[hsl(var(--border))] px-4 py-2.5 text-sm font-semibold">
            Mark as fail
          </button>
          <button className="rounded-lg border border-[hsl(var(--border))] px-4 py-2.5 text-sm font-semibold">
            Mark N/A
          </button>
        </div>
      </section>
    </div>
  );
}
type RiskFlagDetailPageProps = {
  params: { id: string };
};

export default function RiskFlagDetailPage({ params }: RiskFlagDetailPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Risk flag {params.id}</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Resolution workflow scaffold with acknowledge, resolve, and verify states.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Current state</p>
            <p className="mt-1 font-medium">Open</p>
          </div>
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Severity</p>
            <p className="mt-1 font-medium">Critical</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button className="rounded-lg bg-[hsl(var(--primary))] px-4 py-2.5 text-sm font-semibold text-[hsl(var(--primary-foreground))]">
            Acknowledge flag
          </button>
          <button className="rounded-lg border border-[hsl(var(--border))] px-4 py-2.5 text-sm font-semibold">
            Submit resolution
          </button>
          <button className="rounded-lg border border-[hsl(var(--border))] px-4 py-2.5 text-sm font-semibold">
            Verify resolution
          </button>
        </div>
      </section>
    </div>
  );
}
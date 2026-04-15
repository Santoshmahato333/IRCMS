export default function ScoreSimulatePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Score simulator</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          What-if workflow placeholder for projections and remediation planning.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Projected score</p>
            <p className="mt-1 text-2xl font-semibold">91.2</p>
          </div>
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Projected status</p>
            <p className="mt-1 text-2xl font-semibold">IPO Ready</p>
          </div>
        </div>
      </section>
    </div>
  );
}
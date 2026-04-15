export default function ScoreHistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Score history</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Score trend chart placeholder.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="flex min-h-72 items-center justify-center rounded-xl border border-dashed border-[hsl(var(--border))] bg-[hsl(var(--muted))] text-sm text-[hsl(var(--muted-foreground))]">
          Trend chart area reserved for historical score snapshots.
        </div>
      </section>
    </div>
  );
}
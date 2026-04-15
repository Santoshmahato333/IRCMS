export default function NominateExpertsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Nominate experts</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Nomination form scaffold for up to three experts.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <input className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm" placeholder="Expert name" />
          <input className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm" placeholder="CA certificate number" />
        </div>
      </section>
    </div>
  );
}
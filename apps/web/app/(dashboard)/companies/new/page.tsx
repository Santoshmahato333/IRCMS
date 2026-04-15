export default function NewCompanyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Create company</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Wizard scaffolding will be replaced by the five-step creation flow.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <input className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm" placeholder="Company name" />
          <input className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm" placeholder="PAN number" />
          <input className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm" placeholder="Registration number" />
          <select className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm">
            <option>Sector</option>
            <option>general</option>
            <option>manufacturing</option>
            <option>hydropower_energy</option>
          </select>
        </div>

        <div className="mt-6 flex gap-3">
          <button className="rounded-lg bg-[hsl(var(--primary))] px-4 py-2.5 text-sm font-semibold text-[hsl(var(--primary-foreground))]">
            Save draft
          </button>
          <button className="rounded-lg border border-[hsl(var(--border))] px-4 py-2.5 text-sm font-semibold">
            Next step
          </button>
        </div>
      </section>
    </div>
  );
}
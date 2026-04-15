const domains = [
  { name: 'Financial Integrity', completed: 8, total: 8, status: '100%' },
  { name: 'Revenue & Receivables', completed: 5, total: 7, status: '71%' },
  { name: 'Related Party', completed: 4, total: 4, status: '100%' },
  { name: 'Governance & Legal', completed: 4, total: 6, status: '67%' }
];

export default function ChecklistPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Compliance checklist</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Domain-grouped checklist scaffold with room for item detail and evidence flow.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="space-y-4">
          {domains.map((domain) => (
            <div key={domain.name} className="rounded-xl border border-[hsl(var(--border))] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{domain.name}</p>
                  <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
                    {domain.completed}/{domain.total} pass
                  </p>
                </div>
                <span className="rounded-full border border-[hsl(var(--border))] px-3 py-1 text-xs font-medium">
                  {domain.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
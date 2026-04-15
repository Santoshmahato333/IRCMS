const years = [
  { year: '2080/81', status: 'verified', completion: '100%' },
  { year: '2079/80', status: 'entered', completion: '76%' },
  { year: '2078/79', status: 'incomplete', completion: '42%' },
  { year: 'Interim 2081/82', status: 'pending', completion: '0%' }
];

export default function FinancialsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Financial data</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Fiscal year register for the active company.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="space-y-3">
          {years.map((item) => (
            <a
              key={item.year}
              href={`/financials/${encodeURIComponent(item.year)}`}
              className="flex items-center justify-between rounded-xl border border-[hsl(var(--border))] px-4 py-3 hover:bg-[hsl(var(--muted))]"
            >
              <div>
                <p className="font-medium">{item.year}</p>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">Completion: {item.completion}</p>
              </div>
              <span className="text-sm capitalize text-[hsl(var(--muted-foreground))]">{item.status}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
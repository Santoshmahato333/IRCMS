type FinancialYearPageProps = {
  params: { fiscalYear: string };
};

export default function FinancialYearPage({ params }: FinancialYearPageProps) {
  const tabs = [
    'Revenue & P&L',
    'Balance Sheet',
    'Equity',
    'Contingent Liabilities',
    'Related Party',
    'Audit Information',
    'Restatements & Policy',
    'Sector-Specific'
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{params.fiscalYear}</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Tabbed financial entry form scaffold.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              className="rounded-full border border-[hsl(var(--border))] px-4 py-2 text-sm font-medium hover:bg-[hsl(var(--muted))]"
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Gross Profit Margin</p>
            <p className="mt-1 text-lg font-semibold">Placeholder calculation</p>
          </div>
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Debt-to-Assets</p>
            <p className="mt-1 text-lg font-semibold">Placeholder calculation</p>
          </div>
        </div>
      </section>
    </div>
  );
}
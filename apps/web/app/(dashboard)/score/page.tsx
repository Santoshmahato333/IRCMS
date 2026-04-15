const domainRows = [
  ['Financial Integrity', '25%', '87.5', '21.9', '7/8'],
  ['Revenue & Receivables', '20%', '71.4', '14.3', '5/7'],
  ['Related Party', '15%', '100.0', '15.0', '4/4'],
  ['Governance & Legal', '15%', '66.7', '10.0', '4/6']
];

export default function ScorePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">IPO readiness score</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Score hero, breakdown table, and trend scaffolding.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--muted))] p-6">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Overall score</p>
            <p className="mt-3 text-5xl font-semibold tracking-tight">82.4 / 100</p>
            <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Nearly ready</p>
          </div>
          <div className="rounded-2xl border border-[hsl(var(--border))] p-6">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Score inputs</p>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between"><span>Base Score</span><span>88.5</span></div>
              <div className="flex justify-between"><span>Penalty Multiplier</span><span>0.93</span></div>
              <div className="flex justify-between"><span>Critical Flags</span><span>0</span></div>
              <div className="flex justify-between"><span>Active Flags</span><span>8</span></div>
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-[hsl(var(--border))]">
          <table className="min-w-full divide-y divide-[hsl(var(--border))] text-sm">
            <thead className="bg-[hsl(var(--muted))] text-left text-[hsl(var(--muted-foreground))]">
              <tr>
                <th className="px-4 py-3 font-medium">Domain</th>
                <th className="px-4 py-3 font-medium">Weight</th>
                <th className="px-4 py-3 font-medium">Raw Score</th>
                <th className="px-4 py-3 font-medium">Weighted</th>
                <th className="px-4 py-3 font-medium">Items</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {domainRows.map((row) => (
                <tr key={row[0]} className="hover:bg-[hsl(var(--muted))]">
                  {row.map((cell) => (
                    <td key={cell} className="px-4 py-3">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
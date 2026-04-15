const flags = [
  { code: 'G-01', severity: 'critical', status: 'open', value: '88.9%', threshold: '75%' },
  { code: 'DQ-01', severity: 'critical', status: 'acknowledged', value: 'adverse', threshold: 'clean' },
  { code: 'R-03', severity: 'high', status: 'in_progress', value: '34%', threshold: '20%' }
];

export default function RiskFlagsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Risk flags</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Risk flag register scaffold with room for resolution workflow.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
          {['Critical: 2', 'High: 5', 'Medium: 3', 'Low: 1'].map((stat) => (
            <div key={stat} className="rounded-xl border border-[hsl(var(--border))] p-4">
              <p className="font-medium">{stat}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-[hsl(var(--border))]">
          <table className="min-w-full divide-y divide-[hsl(var(--border))] text-sm">
            <thead className="bg-[hsl(var(--muted))] text-left text-[hsl(var(--muted-foreground))]">
              <tr>
                <th className="px-4 py-3 font-medium">Rule Code</th>
                <th className="px-4 py-3 font-medium">Severity</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Triggered Value</th>
                <th className="px-4 py-3 font-medium">Threshold</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {flags.map((flag) => (
                <tr key={flag.code} className="hover:bg-[hsl(var(--muted))]">
                  <td className="px-4 py-3 font-medium">{flag.code}</td>
                  <td className="px-4 py-3 capitalize">{flag.severity}</td>
                  <td className="px-4 py-3 capitalize">{flag.status}</td>
                  <td className="px-4 py-3">{flag.value}</td>
                  <td className="px-4 py-3">{flag.threshold}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
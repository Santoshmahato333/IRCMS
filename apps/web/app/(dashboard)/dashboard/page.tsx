import { dashboardDomainLabels, dashboardMetrics, dashboardScore } from '@/lib/dashboard-data';

const metrics = [
  { label: 'IPO Score', value: `${dashboardScore.overallScore.toFixed(1)} / 100`, tone: 'text-emerald-600' },
  { label: 'Open Flags', value: `${dashboardMetrics.openFlags} active`, tone: 'text-rose-600' },
  { label: 'Checklist Progress', value: dashboardMetrics.checklistComplete, tone: 'text-sky-600' },
  { label: 'Penalty', value: `× ${dashboardScore.penaltyMultiplier.toFixed(2)}`, tone: 'text-amber-600' }
];

export default function DashboardPage() {
  const domainRows = Object.entries(dashboardScore.domainScores).map(([domainNumber, rawScore]) => {
    const label = dashboardDomainLabels[Number(domainNumber)] ?? `Domain ${domainNumber}`;
    const weight = `${Math.round((Number(domainNumber) === 1 ? 0.25 : Number(domainNumber) === 2 ? 0.2 : Number(domainNumber) === 3 ? 0.15 : Number(domainNumber) === 4 ? 0.15 : Number(domainNumber) === 5 ? 0.1 : Number(domainNumber) === 6 ? 0.1 : 0.05) * 100)}%`;
    const weighted = (rawScore * (Number(domainNumber) === 1 ? 0.25 : Number(domainNumber) === 2 ? 0.2 : Number(domainNumber) === 3 ? 0.15 : Number(domainNumber) === 4 ? 0.15 : Number(domainNumber) === 5 ? 0.1 : Number(domainNumber) === 6 ? 0.1 : 0.05)).toFixed(1);

    return [label, weight, rawScore.toFixed(1), weighted, 'scaffolded'];
  });

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article
            key={metric.label}
            className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm"
          >
            <p className="text-sm text-[hsl(var(--muted-foreground))]">{metric.label}</p>
            <p className={`mt-3 text-2xl font-semibold tracking-tight ${metric.tone}`}>{metric.value}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <article className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Domain Score Radar</h2>
              <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
                Score-engine output mapped to the dashboard view.
              </p>
            </div>
            <span className="rounded-full border border-[hsl(var(--border))] px-3 py-1 text-xs font-medium text-[hsl(var(--muted-foreground))]">
              {dashboardScore.status}
            </span>
          </div>
          <div className="mt-6 overflow-hidden rounded-xl border border-[hsl(var(--border))]">
            <table className="min-w-full divide-y divide-[hsl(var(--border))] text-sm">
              <thead className="bg-[hsl(var(--muted))] text-left text-[hsl(var(--muted-foreground))]">
                <tr>
                  <th className="px-4 py-3 font-medium">Domain</th>
                  <th className="px-4 py-3 font-medium">Weight</th>
                  <th className="px-4 py-3 font-medium">Raw Score</th>
                  <th className="px-4 py-3 font-medium">Weighted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {domainRows.map((row) => (
                  <tr key={row[0]} className="hover:bg-[hsl(var(--muted))]">
                    {row.map((cell) => (
                      <td key={cell} className="px-4 py-3">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Recent Activity</h2>
          <div className="mt-4 space-y-4">
            {[
              `Score recalculated to ${dashboardScore.overallScore.toFixed(1)}`,
              `${dashboardMetrics.criticalFlags} critical flags active`,
              `Checklist at ${dashboardMetrics.checklistPercent}`,
              `Penalty multiplier ${dashboardScore.penaltyMultiplier.toFixed(2)}`
            ].map((item) => (
              <div key={item} className="rounded-xl border border-[hsl(var(--border))] p-4">
                <p className="font-medium">{item}</p>
                <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">2 hours ago</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
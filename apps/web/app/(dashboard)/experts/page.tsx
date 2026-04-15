const experts = [
  { name: 'ABC & Co. Chartered Accountants', status: 'appointed', rank: 1 },
  { name: 'Himalayan Advisory', status: 'nominated', rank: 2 },
  { name: 'NMB Consulting', status: 'active', rank: 3 }
];

export default function ExpertsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Experts</h1>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
            Expert nomination and appointment workflow scaffold.
          </p>
        </div>
        <a
          href="/experts/nominate"
          className="rounded-lg bg-[hsl(var(--primary))] px-4 py-2.5 text-sm font-semibold text-[hsl(var(--primary-foreground))]"
        >
          Nominate experts
        </a>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="overflow-hidden rounded-xl border border-[hsl(var(--border))]">
          <table className="min-w-full divide-y divide-[hsl(var(--border))] text-sm">
            <thead className="bg-[hsl(var(--muted))] text-left text-[hsl(var(--muted-foreground))]">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Nomination Rank</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {experts.map((expert) => (
                <tr key={expert.name} className="hover:bg-[hsl(var(--muted))]">
                  <td className="px-4 py-3 font-medium">{expert.name}</td>
                  <td className="px-4 py-3 capitalize">{expert.status}</td>
                  <td className="px-4 py-3">{expert.rank}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
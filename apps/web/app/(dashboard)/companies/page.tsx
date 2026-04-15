const companies = [
  { name: 'Nepal Test Manufacturing Ltd', sector: 'manufacturing', status: 'preparing', score: '78.2', flags: 4 },
  { name: 'Himalayan Hydro Power Co.', sector: 'hydropower_energy', status: 'under_review', score: '66.1', flags: 7 },
  { name: 'Everest Investment House', sector: 'investment_company', status: 'active', score: '84.9', flags: 2 }
];

export default function CompaniesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Companies</h1>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
            Company registry, IPO readiness, and compliance context.
          </p>
        </div>
        <a
          href="/companies/new"
          className="rounded-lg bg-[hsl(var(--primary))] px-4 py-2.5 text-sm font-semibold text-[hsl(var(--primary-foreground))]"
        >
          + New Company
        </a>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-3">
          <input
            className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm outline-none"
            placeholder="Search by name or PAN"
          />
          <select className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm outline-none">
            <option>Status</option>
            <option>active</option>
            <option>preparing</option>
            <option>under_review</option>
          </select>
          <select className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm outline-none">
            <option>Sector</option>
            <option>general</option>
            <option>manufacturing</option>
            <option>hydropower_energy</option>
          </select>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-[hsl(var(--border))]">
          <table className="min-w-full divide-y divide-[hsl(var(--border))] text-sm">
            <thead className="bg-[hsl(var(--muted))] text-left text-[hsl(var(--muted-foreground))]">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Sector</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">IPO Score</th>
                <th className="px-4 py-3 font-medium">Open Flags</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {companies.map((company) => (
                <tr key={company.name} className="hover:bg-[hsl(var(--muted))]">
                  <td className="px-4 py-3 font-medium">{company.name}</td>
                  <td className="px-4 py-3">{company.sector}</td>
                  <td className="px-4 py-3 capitalize">{company.status}</td>
                  <td className="px-4 py-3">{company.score}</td>
                  <td className="px-4 py-3">{company.flags}</td>
                  <td className="px-4 py-3">
                    <a href="/companies/demo-company" className="font-medium text-sky-700">
                      View
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
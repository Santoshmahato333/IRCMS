const parties = [
  { name: 'ABC Holdings Pvt. Ltd.', relationship: 'shareholder', status: 'active', txnCount: 4 },
  { name: 'Everest Construction', relationship: 'associate', status: 'active', txnCount: 2 },
  { name: 'Board Member Family Trust', relationship: 'family_member', status: 'active', txnCount: 1 }
];

export default function RelatedPartiesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Related parties</h1>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
            Register and transaction summary scaffolding.
          </p>
        </div>
        <a
          href="/related-parties/new"
          className="rounded-lg bg-[hsl(var(--primary))] px-4 py-2.5 text-sm font-semibold text-[hsl(var(--primary-foreground))]"
        >
          + New Related Party
        </a>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="overflow-hidden rounded-xl border border-[hsl(var(--border))]">
          <table className="min-w-full divide-y divide-[hsl(var(--border))] text-sm">
            <thead className="bg-[hsl(var(--muted))] text-left text-[hsl(var(--muted-foreground))]">
              <tr>
                <th className="px-4 py-3 font-medium">Party Name</th>
                <th className="px-4 py-3 font-medium">Relationship</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Txn Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {parties.map((party) => (
                <tr key={party.name} className="hover:bg-[hsl(var(--muted))]">
                  <td className="px-4 py-3 font-medium">{party.name}</td>
                  <td className="px-4 py-3 capitalize">{party.relationship}</td>
                  <td className="px-4 py-3 capitalize">{party.status}</td>
                  <td className="px-4 py-3">{party.txnCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
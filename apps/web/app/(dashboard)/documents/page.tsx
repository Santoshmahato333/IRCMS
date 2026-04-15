const documents = [
  { title: 'Audit Report FY 2080/81', category: 'Audit Reports', status: 'verified' },
  { title: 'Interim Financials', category: 'Financial Statements', status: 'under_review' },
  { title: 'Board Resolution', category: 'Legal', status: 'uploaded' }
];

export default function DocumentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Documents</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Document vault scaffolding with upload and verification flows.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="overflow-hidden rounded-xl border border-[hsl(var(--border))]">
          <table className="min-w-full divide-y divide-[hsl(var(--border))] text-sm">
            <thead className="bg-[hsl(var(--muted))] text-left text-[hsl(var(--muted-foreground))]">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Verification Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {documents.map((document) => (
                <tr key={document.title} className="hover:bg-[hsl(var(--muted))]">
                  <td className="px-4 py-3 font-medium">{document.title}</td>
                  <td className="px-4 py-3">{document.category}</td>
                  <td className="px-4 py-3 capitalize">{document.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
const auditEntries = [
  { action: 'financial_data.update', entityType: 'financial_data', entityId: 'fd-1' },
  { action: 'risk_flag.resolve', entityType: 'risk_flags', entityId: 'rf-9' },
  { action: 'document.verify', entityType: 'documents', entityId: 'doc-2' }
];

export default function AuditLogPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Audit log</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Write-operation trail scaffold.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="overflow-hidden rounded-xl border border-[hsl(var(--border))]">
          <table className="min-w-full divide-y divide-[hsl(var(--border))] text-sm">
            <thead className="bg-[hsl(var(--muted))] text-left text-[hsl(var(--muted-foreground))]">
              <tr>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Entity Type</th>
                <th className="px-4 py-3 font-medium">Entity ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {auditEntries.map((entry) => (
                <tr key={entry.entityId} className="hover:bg-[hsl(var(--muted))]">
                  <td className="px-4 py-3 font-medium">{entry.action}</td>
                  <td className="px-4 py-3">{entry.entityType}</td>
                  <td className="px-4 py-3">{entry.entityId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
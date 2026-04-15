const reports = [
  'IPO Readiness Report',
  'Financial Data Summary',
  'Related Party Transactions Report',
  'Expert Due Diligence Report',
  'Submission Readiness Checklist'
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Reports</h1>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
            Export and PDF generation scaffold.
          </p>
        </div>
        <a
          href="/reports/generate"
          className="rounded-lg bg-[hsl(var(--primary))] px-4 py-2.5 text-sm font-semibold text-[hsl(var(--primary-foreground))]"
        >
          Generate report
        </a>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="space-y-3">
          {reports.map((report) => (
            <div key={report} className="rounded-xl border border-[hsl(var(--border))] p-4">
              <p className="font-medium">{report}</p>
              <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">PDF / XLSX export scaffold</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
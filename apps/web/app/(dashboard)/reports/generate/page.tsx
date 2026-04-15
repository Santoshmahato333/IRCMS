export default function GenerateReportPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Generate report</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Report selection and generation form scaffold.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <select className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm">
            <option>IPO Readiness Report</option>
            <option>Financial Data Summary</option>
            <option>Related Party Transactions Report</option>
            <option>Expert Due Diligence Report</option>
            <option>Submission Readiness Checklist</option>
          </select>
          <select className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm">
            <option>Include charts</option>
            <option>Yes</option>
            <option>No</option>
          </select>
        </div>
      </section>
    </div>
  );
}
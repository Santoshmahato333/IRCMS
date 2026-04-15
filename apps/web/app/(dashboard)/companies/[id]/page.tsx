type CompanyDetailPageProps = {
  params: { id: string };
};

export default function CompanyDetailPage({ params }: CompanyDetailPageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Company detail</h1>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Company ID: {params.id}</p>
        </div>
        <a
          href={`/companies/${params.id}/edit`}
          className="rounded-lg border border-[hsl(var(--border))] px-4 py-2.5 text-sm font-semibold"
        >
          Edit company
        </a>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Overview</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[hsl(var(--border))] p-4">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Status</p>
              <p className="mt-1 text-base font-medium">Preparing</p>
            </div>
            <div className="rounded-xl border border-[hsl(var(--border))] p-4">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">IPO readiness</p>
              <p className="mt-1 text-base font-medium">82.4 / 100</p>
            </div>
            <div className="rounded-xl border border-[hsl(var(--border))] p-4">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Open flags</p>
              <p className="mt-1 text-base font-medium">3 critical, 5 high</p>
            </div>
            <div className="rounded-xl border border-[hsl(var(--border))] p-4">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Target IPO date</p>
              <p className="mt-1 text-base font-medium">2081/12/01</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Tabs</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="rounded-xl border border-[hsl(var(--border))] p-4">Overview tab placeholder</div>
            <div className="rounded-xl border border-[hsl(var(--border))] p-4">Users tab placeholder</div>
            <div className="rounded-xl border border-[hsl(var(--border))] p-4">Settings tab placeholder</div>
          </div>
        </section>
      </div>
    </div>
  );
}
type CompanyEditPageProps = {
  params: { id: string };
};

export default function CompanyEditPage({ params }: CompanyEditPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Edit company</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Editing company ID: {params.id}</p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <input className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm" placeholder="Company name" />
          <input className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm" placeholder="Registered address" />
          <input className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm" placeholder="Contact email" />
          <input className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 text-sm" placeholder="Contact phone" />
        </div>

        <div className="mt-6 flex gap-3">
          <button className="rounded-lg bg-[hsl(var(--primary))] px-4 py-2.5 text-sm font-semibold text-[hsl(var(--primary-foreground))]">
            Save changes
          </button>
          <button className="rounded-lg border border-[hsl(var(--border))] px-4 py-2.5 text-sm font-semibold">
            Cancel
          </button>
        </div>
      </section>
    </div>
  );
}
type ExpertDetailPageProps = {
  params: { id: string };
};

export default function ExpertDetailPage({ params }: ExpertDetailPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Expert {params.id}</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Timeline and DD task scaffold.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Status</p>
            <p className="mt-1 font-medium">Active</p>
          </div>
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Days remaining</p>
            <p className="mt-1 font-medium">12</p>
          </div>
        </div>
      </section>
    </div>
  );
}
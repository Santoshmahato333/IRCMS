type RelatedPartyDetailPageProps = {
  params: { id: string };
};

export default function RelatedPartyDetailPage({ params }: RelatedPartyDetailPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Related party {params.id}</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Detail and transaction history scaffold.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Relationship</p>
            <p className="mt-1 font-medium">Shareholder</p>
          </div>
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Txn Count</p>
            <p className="mt-1 font-medium">4</p>
          </div>
        </div>
      </section>
    </div>
  );
}
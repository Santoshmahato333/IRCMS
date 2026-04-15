export function Topbar() {
  return (
    <header className="border-b border-[hsl(var(--border))] bg-[hsl(var(--card))] px-6 py-4 lg:px-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Dashboard</p>
          <h2 className="text-lg font-semibold tracking-tight">Company compliance overview</h2>
        </div>
        <a
          href="/users"
          className="rounded-full border border-[hsl(var(--border))] px-4 py-2 text-sm text-[hsl(var(--muted-foreground))] transition hover:bg-[hsl(var(--muted))]"
        >
          User profile
        </a>
      </div>
    </header>
  );
}
const groups = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', href: '/dashboard' }]
  },
  {
    title: 'Compliance',
    items: [
      { label: 'Financials', href: '/financials' },
      { label: 'Checklist', href: '/checklist' },
      { label: 'Risk Flags', href: '/risk-flags' },
      { label: 'Related Parties', href: '/related-parties' }
    ]
  },
  {
    title: 'Workflow',
    items: [
      { label: 'Tasks', href: '/tasks' },
      { label: 'Documents', href: '/documents' },
      { label: 'Experts', href: '/experts' }
    ]
  },
  {
    title: 'Analytics',
    items: [
      { label: 'IPO Score', href: '/score' },
      { label: 'Reports', href: '/reports' }
    ]
  },
  {
    title: 'System',
    items: [
      { label: 'Users', href: '/users' },
      { label: 'Audit Log', href: '/audit-log' },
      { label: 'Settings', href: '/settings' }
    ]
  }
];

export function Sidebar() {
  return (
    <div className="flex h-full flex-col p-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[hsl(var(--muted-foreground))]">
          IRCMS
        </p>
        <h1 className="mt-2 text-xl font-semibold tracking-tight">IPO Readiness</h1>
      </div>

      <nav className="mt-8 space-y-6 text-sm">
        {groups.map((group) => (
          <section key={group.title}>
            <p className="px-2 text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--muted-foreground))]">
              {group.title}
            </p>
            <ul className="mt-2 space-y-1">
              {group.items.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="block rounded-lg px-3 py-2 text-[hsl(var(--foreground))] transition hover:bg-[hsl(var(--muted))]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>

      <div className="mt-auto rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--muted))] p-4 text-xs text-[hsl(var(--muted-foreground))]">
        Version 0.1 foundation scaffold
      </div>
    </div>
  );
}
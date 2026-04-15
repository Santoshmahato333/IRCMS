const notifications = [
  { title: 'Receivables flag triggered', body: 'G-01 now requires review.', unread: true },
  { title: 'Document verified', body: 'Audit report was verified by manager.', unread: false },
  { title: 'Expert deadline warning', body: 'Expert due date in 7 days.', unread: true }
];

export default function NotificationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Notifications</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          In-app notification center scaffold.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="space-y-4">
          {notifications.map((notification) => (
            <div key={notification.title} className="rounded-xl border border-[hsl(var(--border))] p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">{notification.title}</p>
                  <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">{notification.body}</p>
                </div>
                <span className="rounded-full border border-[hsl(var(--border))] px-3 py-1 text-xs font-medium">
                  {notification.unread ? 'Unread' : 'Read'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
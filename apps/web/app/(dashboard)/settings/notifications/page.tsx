const types = [
  'flag_triggered',
  'flag_critical',
  'task_overdue',
  'task_escalated',
  'expert_deadline_warning',
  'expert_overdue',
  'document_verified',
  'document_rejected',
  'score_changed',
  'disqualification'
];

export default function NotificationSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Notification settings</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Channel toggles and quiet-hour scaffolding.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="space-y-3">
          {types.map((type) => (
            <div key={type} className="flex items-center justify-between rounded-xl border border-[hsl(var(--border))] p-4">
              <div>
                <p className="font-medium capitalize">{type.replaceAll('_', ' ')}</p>
                <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">In-app, email, and SMS preferences</p>
              </div>
              <span className="rounded-full border border-[hsl(var(--border))] px-3 py-1 text-xs font-medium">Enabled</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">System</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          System configuration landing page for prompt parity. Notification preferences live in a
          dedicated subpage.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Platform settings</h2>
          <p className="mt-2 text-sm text-slate-600">
            Auth, security, company defaults, and integration settings can be grouped here.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Notification settings</h2>
          <p className="mt-2 text-sm text-slate-600">
            Channel preferences and quiet hours are available under the notifications subpage.
          </p>
        </div>
      </div>
    </div>
  );
}
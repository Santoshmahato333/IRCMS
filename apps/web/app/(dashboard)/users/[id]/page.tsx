type UserDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function UserDetailPage({ params }: UserDetailPageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">System</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">User detail</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Detail, role assignment, login history, and password reset controls for user {id}.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Profile</h2>
          <p className="mt-2 text-sm text-slate-600">Name, email, phone, and account status.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Role assignment</h2>
          <p className="mt-2 text-sm text-slate-600">Company-specific roles and access control.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Login history</h2>
          <p className="mt-2 text-sm text-slate-600">Last 10 login attempts with IP and result.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Actions</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
              Reset password
            </button>
            <button className="rounded-lg border border-rose-300 px-4 py-2 text-sm font-medium text-rose-700">
              Deactivate user
            </button>
            <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
              Unlock account
            </button>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">Login history</h2>
          <p className="mt-2 text-sm text-slate-600">
            Recent successful and failed sessions, including IP address and outcome.
          </p>
          <a className="mt-4 inline-flex text-sm font-medium text-slate-900 underline" href={`/users/${id}/history`}>
            View full login history
          </a>
        </div>
      </div>
    </div>
  );
}
export default function UsersPage() {
  const users = [
    {
      name: 'Sita Adhikari',
      email: 'sita@ircms.test',
      role: 'admin',
      companies: 'All companies',
      status: 'Active',
      lastLogin: '2 hours ago'
    },
    {
      name: 'Rohan Shrestha',
      email: 'rohan@ircms.test',
      role: 'manager',
      companies: 'Nepal Test Manufacturing Ltd',
      status: 'Locked',
      lastLogin: '1 day ago'
    },
    {
      name: 'Anita Karki',
      email: 'anita@ircms.test',
      role: 'compliance_officer',
      companies: 'Hydro Valley Power Co.',
      status: 'Active',
      lastLogin: 'Yesterday'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">System</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">User management</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Admin-only user and role administration is scaffolded here for prompt alignment.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Users</h2>
          <p className="mt-1 text-sm text-slate-600">
            List users, their role assignments, company scope, and account status.
          </p>
        </div>

        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-6 py-3 font-medium">Name</th>
              <th className="px-6 py-3 font-medium">Email</th>
              <th className="px-6 py-3 font-medium">Role</th>
              <th className="px-6 py-3 font-medium">Companies</th>
              <th className="px-6 py-3 font-medium">Last login</th>
              <th className="px-6 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {users.map((user) => (
              <tr key={user.email} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium text-slate-900">
                  <a className="hover:underline" href={`/users/${user.email}`}>
                    {user.name}
                  </a>
                </td>
                <td className="px-6 py-4 text-slate-600">{user.email}</td>
                <td className="px-6 py-4 capitalize text-slate-600">{user.role}</td>
                <td className="px-6 py-4 text-slate-600">{user.companies}</td>
                <td className="px-6 py-4 text-slate-600">{user.lastLogin}</td>
                <td className="px-6 py-4 text-slate-600">{user.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
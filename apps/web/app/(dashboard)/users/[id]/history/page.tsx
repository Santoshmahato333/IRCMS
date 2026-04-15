type UserHistoryPageProps = {
  params: Promise<{ id: string }>;
};

export default async function UserHistoryPage({ params }: UserHistoryPageProps) {
  const { id } = await params;

  const history = [
    { at: '2 hours ago', ip: '10.0.0.25', result: 'Success' },
    { at: 'Yesterday', ip: '10.0.0.29', result: 'Success' },
    { at: '2 days ago', ip: '10.0.0.51', result: 'Failed password' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">System</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Login history</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">Authentication activity for user {id}.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-6 py-3 font-medium">Timestamp</th>
              <th className="px-6 py-3 font-medium">IP address</th>
              <th className="px-6 py-3 font-medium">Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {history.map((entry) => (
              <tr key={`${entry.at}-${entry.ip}`}>
                <td className="px-6 py-4 text-slate-600">{entry.at}</td>
                <td className="px-6 py-4 text-slate-600">{entry.ip}</td>
                <td className="px-6 py-4 text-slate-600">{entry.result}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
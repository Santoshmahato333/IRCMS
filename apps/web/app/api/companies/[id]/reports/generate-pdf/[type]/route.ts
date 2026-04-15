type RouteContext = {
  params: { id: string; type: string };
};

export async function POST(request: Request, { params }: RouteContext) {
  const body = (await request.json().catch(() => ({}))) as {
    fiscalYears?: string[];
    includeCharts?: boolean;
  };

  const url = new URL(request.url);
  url.pathname = `/api/companies/${params.id}/reports/generate`;

  const forwardedRequest = new Request(url.toString(), {
    method: 'POST',
    headers: request.headers,
    body: JSON.stringify({
      reportType: params.type,
      fiscalYears: body.fiscalYears ?? [],
      includeCharts: body.includeCharts ?? false
    })
  });

  const { POST } = await import('../../generate/route');
  return POST(forwardedRequest, { params: { id: params.id } });
}

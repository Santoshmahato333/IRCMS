type RouteContext = {
  params: { id: string };
};

export async function POST(request: Request, { params }: RouteContext) {
  const { prisma } = await import('@ircms/db');
  const { logAudit } = await import('@/lib/audit');
  const { enforcePermission } = await import('@/lib/auth/request-permissions');
  const { createReportJob, saveReportArtifact, updateReportJob } = await import('@/lib/report-store');
  const { enforceMutationSecurity } = await import('@/lib/security/request');

  const permission = await enforcePermission(request, 'report:generate');
  if (!permission.ok) {
    return permission.response;
  }

  const guarded = enforceMutationSecurity(request, 'report:generate', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    reportType?: string;
    fiscalYears?: string[];
    includeCharts?: boolean;
  } | null;

  if (!body?.reportType) {
    return Response.json({ message: 'reportType is required.' }, { status: 400 });
  }

  const company = await prisma.company.findUnique({
    where: { id: params.id },
    select: { id: true, name: true, sector: true, status: true }
  });

  if (!company) {
    return Response.json({ message: 'Company not found.' }, { status: 404 });
  }

  const job = await createReportJob({
    companyId: params.id,
    reportType: body.reportType,
    fiscalYears: body.fiscalYears ?? [],
    includeCharts: body.includeCharts ?? false,
    createdBy: permission.auth.userId
  });

  await updateReportJob(job.id, params.id, { status: 'processing' });

  try {
    const [financialsCount, riskFlagStats, checklistCount] = await Promise.all([
      prisma.financialData.count({ where: { companyId: params.id } }),
      prisma.riskFlag.groupBy({
        by: ['severity'],
        where: { companyId: params.id },
        _count: { severity: true }
      }),
      prisma.checklistInstance.count({ where: { companyId: params.id } })
    ]);

    const riskLines = (riskFlagStats as Array<{ severity: 'critical' | 'high' | 'medium' | 'low'; _count: { severity: number } }>)
      .map((item) => `- ${item.severity}: ${item._count.severity}`)
      .join('\n');

    const content = [
      `IRCMS Generated Report`,
      `======================`,
      `Report ID: ${job.id}`,
      `Report Type: ${body.reportType}`,
      `Company: ${company.name}`,
      `Company Sector: ${company.sector}`,
      `Company Status: ${company.status}`,
      `Created At: ${new Date().toISOString()}`,
      `Include Charts: ${body.includeCharts ? 'Yes' : 'No'}`,
      `Fiscal Years: ${(body.fiscalYears ?? []).join(', ') || 'All available'}`,
      '',
      `Summary`,
      `-------`,
      `Financial records: ${financialsCount}`,
      `Checklist items: ${checklistCount}`,
      `Risk flags by severity:`,
      riskLines || '- none'
    ].join('\n');

    const artifact = await saveReportArtifact({
      companyId: params.id,
      reportId: job.id,
      reportType: body.reportType,
      content
    });

    const completed = await updateReportJob(job.id, params.id, {
      status: 'completed',
      fileName: artifact.fileName,
      filePath: artifact.filePath,
      mimeType: artifact.mimeType,
      completedAt: new Date().toISOString(),
      error: null
    });

    await logAudit({
      companyId: params.id,
      userId: permission.auth.userId,
      userEmail: 'manager@example.com',
      action: 'report.generate',
      entityType: 'report',
      entityId: job.id,
      changes: {
        status: { before: 'queued', after: 'completed' },
        reportType: { before: null, after: body.reportType }
      }
    });

    return Response.json(
      {
        companyId: params.id,
        reportId: job.id,
        reportType: body.reportType,
        status: completed?.status ?? 'completed',
        downloadUrl: `/api/companies/${params.id}/reports/${job.id}/download`
      },
      { status: 202 }
    );
  } catch (error) {
    await updateReportJob(job.id, params.id, {
      status: 'failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    });

    return Response.json(
      {
        companyId: params.id,
        reportId: job.id,
        status: 'failed',
        message: 'Failed to generate report.'
      },
      { status: 500 }
    );
  }
}
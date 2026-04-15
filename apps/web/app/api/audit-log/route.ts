import { prisma } from '@ircms/db';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  const auditLogs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50
  });

  return Response.json({ auditLogs }, { status: 200 });
}
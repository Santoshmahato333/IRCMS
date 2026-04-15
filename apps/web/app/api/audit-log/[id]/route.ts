import { prisma } from '@ircms/db';

type RouteContext = {
  params: { id: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const auditLog = await prisma.auditLog.findUnique({
    where: { id: params.id }
  });

  if (!auditLog) {
    return Response.json({ message: 'Audit log not found.' }, { status: 404 });
  }

  return Response.json({ auditLog }, { status: 200 });
}
import { prisma } from '@ircms/db';

type RouteContext = {
  params: { id: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const experts = await prisma.expertAppointment.findMany({
    where: { companyId: params.id },
    orderBy: { createdAt: 'desc' }
  });

  return Response.json({ experts }, { status: 200 });
}

import { prisma } from '@ircms/db';

type RouteContext = {
  params: { id: string; expertId: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const ddTasks = await prisma.expertDDTask.findMany({
    where: { expertAppointment: { companyId: params.id, id: params.expertId } },
    orderBy: { createdAt: 'asc' }
  });

  return Response.json({ ddTasks }, { status: 200 });
}
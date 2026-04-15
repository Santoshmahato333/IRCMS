import { prisma } from '@ircms/db';

type RouteContext = {
  params: { id: string };
};

export async function PATCH(_request: Request, { params }: RouteContext) {
  await prisma.notification.updateMany({
    where: { id: params.id },
    data: { isRead: true, readAt: new Date() }
  });

  return Response.json({ message: 'Notification marked as read.' }, { status: 200 });
}
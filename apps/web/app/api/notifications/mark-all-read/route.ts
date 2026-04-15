import { prisma } from '@ircms/db';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';


export async function PATCH() {
  await prisma.notification.updateMany({
    where: { isRead: false },
    data: { isRead: true, readAt: new Date() }
  });

  return Response.json({ message: 'All notifications marked as read.' }, { status: 200 });
}
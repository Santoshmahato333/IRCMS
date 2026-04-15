import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';

type RouteContext = {
  params: { id: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const checklistInstances = await prisma.checklistInstance.findMany({
    where: { companyId: params.id },
    include: { template: true },
    orderBy: { createdAt: 'asc' }
  });

  return NextResponse.json({ checklistInstances }, { status: 200 });
}
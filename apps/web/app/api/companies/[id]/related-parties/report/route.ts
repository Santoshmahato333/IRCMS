import { prisma } from '../../../../../../../../packages/db/src';

type RouteContext = {
  params: { id: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const relatedParties = await prisma.relatedParty.findMany({
    where: { companyId: params.id },
    include: { transactions: true }
  });

  return Response.json({ relatedParties }, { status: 200 });
}
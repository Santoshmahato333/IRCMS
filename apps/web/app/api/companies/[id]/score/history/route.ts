import { NextResponse } from 'next/server';

type RouteContext = {
  params: { id: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  return NextResponse.json({ message: `Score history for company ${params.id} scaffolded.` }, { status: 501 });
}
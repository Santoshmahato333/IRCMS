import { NextResponse } from 'next/server';

type RouteContext = {
  params: { id: string };
};

export async function POST(_request: Request, { params }: RouteContext) {
  return NextResponse.json({ message: `Score simulation for company ${params.id} scaffolded.` }, { status: 501 });
}
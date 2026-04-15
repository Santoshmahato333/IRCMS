import { NextResponse } from 'next/server';

type UserActionRouteProps = {
  params: Promise<{ id: string }>;
};

export async function POST(_: Request, { params }: UserActionRouteProps) {
  const { id } = await params;

  return NextResponse.json(
    {
      id,
      message: 'Password reset email dispatch is not yet implemented.'
    },
    { status: 501 }
  );
}
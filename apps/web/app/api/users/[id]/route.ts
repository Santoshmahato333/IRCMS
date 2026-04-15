import { NextResponse } from 'next/server';

type UserRouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, { params }: UserRouteParams) {
  const { id } = await params;

  return NextResponse.json(
    {
      id,
      message: 'User detail API scaffold.'
    },
    { status: 200 }
  );
}

export async function PATCH(_: Request, { params }: UserRouteParams) {
  const { id } = await params;

  return NextResponse.json(
    {
      id,
      message: 'User update is not yet implemented.'
    },
    { status: 501 }
  );
}

export async function DELETE(_: Request, { params }: UserRouteParams) {
  const { id } = await params;

  return NextResponse.json(
    {
      id,
      message: 'User deactivation is not yet implemented.'
    },
    { status: 501 }
  );
}
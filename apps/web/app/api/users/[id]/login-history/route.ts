import { NextResponse } from 'next/server';

type UserHistoryRouteProps = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, { params }: UserHistoryRouteProps) {
  const { id } = await params;

  return NextResponse.json(
    {
      id,
      history: [
        { at: new Date().toISOString(), ipAddress: '10.0.0.25', result: 'success' },
        { at: new Date().toISOString(), ipAddress: '10.0.0.29', result: 'success' }
      ]
    },
    { status: 200 }
  );
}
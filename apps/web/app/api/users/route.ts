import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';


export async function GET() {
  return NextResponse.json(
    {
      users: [
        { id: 'user-1', name: 'Sita Adhikari', email: 'sita@ircms.test', role: 'admin', status: 'active' },
        { id: 'user-2', name: 'Rohan Shrestha', email: 'rohan@ircms.test', role: 'manager', status: 'locked' }
      ],
      message: 'User management API scaffold.'
    },
    { status: 200 }
  );
}

export async function POST() {
  return NextResponse.json(
    {
      message: 'User creation is not yet implemented.'
    },
    { status: 501 }
  );
}
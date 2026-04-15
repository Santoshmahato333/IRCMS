import { NextResponse } from 'next/server';
import { getAuthTokenFromRequest, AUTH_COOKIE_NAMES } from '@/lib/auth/http';
import { verifyJWT } from '@/lib/auth/jwt';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: Request) {
  const accessToken = getAuthTokenFromRequest(request, AUTH_COOKIE_NAMES.accessToken);

  if (!accessToken) {
    return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
  }

  let payload;
  try {
    payload = await verifyJWT(accessToken);
  } catch {
    return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
  }

  return NextResponse.json(
    {
      id: payload.sub,
      email: 'manager@example.com',
      role: payload.role,
      companyId: payload.companyId,
      permissions: ['company:read', 'company:update', 'score:read']
    },
    { status: 200 }
  );
}
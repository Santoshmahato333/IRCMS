import { NextResponse } from 'next/server';
import { getAuthTokenFromRequest, AUTH_COOKIE_NAMES } from '@/lib/auth/http';
import { verifyJWT } from '@/lib/auth/jwt';
import { findActiveAuthSessionByRefreshTokenHash } from '@ircms/db';
import { hashToken } from '@/lib/auth/hashing';
import { logAudit } from '@/lib/audit';
import { issueAuthCookies } from '../_lib';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';


export async function POST(request: Request) {
  const refreshToken = getAuthTokenFromRequest(request, AUTH_COOKIE_NAMES.refreshToken);

  if (!refreshToken) {
    return NextResponse.json({ message: 'Refresh token missing.' }, { status: 401 });
  }

  let payload;
  try {
    payload = await verifyJWT(refreshToken);
  } catch {
    return NextResponse.json({ message: 'Invalid refresh token.' }, { status: 401 });
  }

  const session = await findActiveAuthSessionByRefreshTokenHash(hashToken(refreshToken));
  if (!session || session.userId !== payload.sub) {
    return NextResponse.json({ message: 'Refresh session not active.' }, { status: 401 });
  }

  const response = NextResponse.json({ message: 'Access token refreshed.' }, { status: 200 });

  await logAudit({
    userId: payload.sub,
    userEmail: 'manager@example.com',
    action: 'auth.refresh',
    entityType: 'auth',
    entityId: payload.sub,
    changes: {
      refreshSessionId: { before: null, after: session.id }
    },
    ipAddress: request.headers.get('x-forwarded-for') ?? undefined,
    userAgent: request.headers.get('user-agent') ?? undefined
  });

  return issueAuthCookies(payload, response);
}
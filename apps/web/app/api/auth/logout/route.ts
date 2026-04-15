import { NextResponse } from 'next/server';
import { clearAuthCookies } from '../_lib';
import { getAuthTokenFromRequest, AUTH_COOKIE_NAMES } from '@/lib/auth/http';
import { revokeAuthSessionByRefreshTokenHash } from '@ircms/db';
import { hashToken } from '@/lib/auth/hashing';
import { logAudit } from '@/lib/audit';
import { enforceRateLimit } from '@/lib/security/request';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';


export async function POST(request: Request) {
  const limited = enforceRateLimit(request, 'auth:logout', 10, 60_000);
  if (limited) {
    return limited;
  }

  const refreshToken = getAuthTokenFromRequest(request, AUTH_COOKIE_NAMES.refreshToken);

  if (refreshToken) {
    await revokeAuthSessionByRefreshTokenHash(hashToken(refreshToken));
  }

  await logAudit({
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'auth.logout',
    entityType: 'auth',
    entityId: 'logout',
    changes: {
      refreshTokenPresent: { before: null, after: Boolean(refreshToken) }
    },
    ipAddress: request.headers.get('x-forwarded-for') ?? undefined,
    userAgent: request.headers.get('user-agent') ?? undefined
  });

  return clearAuthCookies(NextResponse.json({ message: 'Logged out.' }, { status: 200 }));
}
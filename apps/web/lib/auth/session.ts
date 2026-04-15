import type { JwtPayload } from './jwt.ts';
import { signJWT } from './jwt.ts';
import { randomBytes } from 'crypto';

export const ACCESS_TOKEN_COOKIE = 'access_token';
export const REFRESH_TOKEN_COOKIE = 'refresh_token';
export const CSRF_TOKEN_COOKIE = 'csrf_token';

export async function createSessionTokens(payload: JwtPayload) {
  const accessToken = await signJWT(payload, 'access');
  const refreshToken = await signJWT(payload, 'refresh');
  const csrfToken = Buffer.from(randomBytes(32)).toString('hex');

  return { accessToken, refreshToken, csrfToken };
}

export function buildCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: 'strict' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeSeconds
  };
}
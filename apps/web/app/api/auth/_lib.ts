import { buildCookieOptions, ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE, CSRF_TOKEN_COOKIE, createSessionTokens } from '../../../lib/auth/session.ts';
import type { JwtPayload } from '@/lib/auth/jwt';

type CookieResponse = {
  cookies: {
    set(name: string, value: string, options?: Record<string, unknown>): void;
    get?(name: string): { value: string } | undefined;
  };
};

export async function issueAuthCookies<T extends CookieResponse>(payload: JwtPayload, response: T): Promise<T> {
  const { accessToken, refreshToken, csrfToken } = await createSessionTokens(payload);
  response.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, buildCookieOptions(15 * 60));
  response.cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, buildCookieOptions(7 * 24 * 60 * 60));
  response.cookies.set(CSRF_TOKEN_COOKIE, csrfToken, {
    httpOnly: false,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 7 * 24 * 60 * 60
  });
  return response;
}

export function clearAuthCookies<T extends CookieResponse>(response: T): T {
  response.cookies.set(ACCESS_TOKEN_COOKIE, '', { path: '/', maxAge: 0 });
  response.cookies.set(REFRESH_TOKEN_COOKIE, '', { path: '/', maxAge: 0 });
  response.cookies.set(CSRF_TOKEN_COOKIE, '', { path: '/', maxAge: 0 });
  return response;
}
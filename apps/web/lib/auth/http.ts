export const AUTH_COOKIE_NAMES = {
  accessToken: 'access_token',
  refreshToken: 'refresh_token'
} as const;

export function getAuthTokenFromRequest(request: Request, cookieName: string): string | undefined {
  const cookieHeader = request.headers.get('cookie');

  if (!cookieHeader) {
    return undefined;
  }

  const cookies = cookieHeader.split(';').map((entry) => entry.trim());
  const cookieEntry = cookies.find((entry) => entry.startsWith(`${cookieName}=`));

  if (!cookieEntry) {
    return undefined;
  }

  return decodeURIComponent(cookieEntry.slice(cookieName.length + 1));
}
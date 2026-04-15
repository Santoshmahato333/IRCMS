import { getAuthTokenFromRequest } from '../auth/http.ts';

export const CSRF_HEADER_NAME = 'x-csrf-token';

export function getCsrfTokenFromRequest(request: Request): string | undefined {
  return getAuthTokenFromRequest(request, 'csrf_token');
}

export function assertCsrfToken(request: Request): Response | null {
  const cookieToken = getCsrfTokenFromRequest(request);
  const headerToken = request.headers.get(CSRF_HEADER_NAME);

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return Response.json({ message: 'CSRF validation failed.' }, { status: 403 });
  }

  return null;
}

export function isMutationMethod(method: string): boolean {
  return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase());
}
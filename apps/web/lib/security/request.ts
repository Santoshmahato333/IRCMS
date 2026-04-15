import { assertCsrfToken, isMutationMethod } from './csrf.ts';
import { rateLimit } from './rate-limit.ts';

export function getRequestFingerprint(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for') ?? request.headers.get('x-real-ip') ?? 'unknown';
  const userAgent = request.headers.get('user-agent') ?? 'unknown';
  return `${forwardedFor}:${userAgent}`;
}

export function enforceRateLimit(request: Request, keyPrefix: string, limit = 100, windowMs = 60_000) {
  const key = `${keyPrefix}:${getRequestFingerprint(request)}`;
  const result = rateLimit(key, limit, windowMs);

  if (!result.allowed) {
    return Response.json({ message: 'Rate limit exceeded.' }, { status: 429 });
  }

  return null;
}

export function enforceMutationSecurity(request: Request, keyPrefix: string, limit = 100, windowMs = 60_000) {
  const rateLimitResponse = enforceRateLimit(request, keyPrefix, limit, windowMs);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  if (isMutationMethod(request.method)) {
    return assertCsrfToken(request);
  }

  return null;
}
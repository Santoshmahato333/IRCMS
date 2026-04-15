import { NextRequest, NextResponse } from 'next/server';
import { verifyJWT } from './lib/auth/jwt';
import { SECURITY_HEADERS } from './lib/security/headers';

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('access_token')?.value;
  const isApiRoute = request.nextUrl.pathname.startsWith('/api/');
  const isAuthRoute = request.nextUrl.pathname.startsWith('/api/auth');

  const applySecurityHeaders = (response: NextResponse) => {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      response.headers.set(name, value);
    }

    response.headers.set(
      'Content-Security-Policy',
      "default-src 'self'; frame-ancestors 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self';"
    );

    return response;
  };

  if (isAuthRoute) {
    return applySecurityHeaders(NextResponse.next());
  }

  if (!token) {
    if (isApiRoute) {
      return applySecurityHeaders(NextResponse.json({ message: 'Unauthorized.' }, { status: 401 }));
    }

    return applySecurityHeaders(NextResponse.redirect(new URL('/login', request.url)));
  }

  try {
    const payload = await verifyJWT(token);
    const response = NextResponse.next();
    response.headers.set('x-user-id', payload.sub);
    response.headers.set('x-user-role', payload.role);
    response.headers.set('x-company-id', payload.companyId ?? '');
    return applySecurityHeaders(response);
  } catch {
    const response = isApiRoute
      ? NextResponse.json({ message: 'Unauthorized.' }, { status: 401 })
      : NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('access_token');
    return applySecurityHeaders(response);
  }
}

export const config = {
  matcher: ['/((?!_next|favicon|login).*)']
};
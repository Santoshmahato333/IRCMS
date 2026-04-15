import { NextResponse } from 'next/server';
import { createAuthSession, findUserByEmail } from '@ircms/db';
import { issueAuthCookies } from '../_lib';
import { hashPassword, verifyPassword } from '@/lib/auth/credentials';
import { hashToken } from '@/lib/auth/hashing';
import { isOtpEnabled, verifyOtpCode } from '@/lib/auth/policy';
import { clearLoginAttemptState, getLockPolicy, getLoginAttemptState, registerFailedLoginAttempt } from '@/lib/auth/security-state';
import { logAudit } from '@/lib/audit';
import { enforceRateLimit } from '@/lib/security/request';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';


const demoPasswordHash = hashPassword('Password123!');

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, 'auth:login', 10, 60_000);
  if (limited) {
    return limited;
  }

  const contentType = request.headers.get('content-type') ?? '';
  let body: { email?: string; password?: string; otp?: string } | null = null;

  if (contentType.includes('application/json')) {
    body = (await request.json().catch(() => null)) as { email?: string; password?: string; otp?: string } | null;
  } else if (contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data')) {
    const formData = await request.formData().catch(() => null);
    body = formData
      ? {
          email: String(formData.get('email') ?? ''),
          password: String(formData.get('password') ?? ''),
          otp: String(formData.get('otp') ?? '')
        }
      : null;
  }

  if (!body?.email || !body.password) {
    return NextResponse.json({ message: 'Email and password are required.' }, { status: 400 });
  }

  const lockState = await getLoginAttemptState(body.email);
  if (lockState.isLocked) {
    await logAudit({
      userId: 'demo-user',
      userEmail: body.email,
      action: 'auth.login.locked',
      entityType: 'auth',
      entityId: body.email,
      changes: {
        lockedUntil: { before: null, after: lockState.lockedUntil }
      },
      ipAddress: request.headers.get('x-forwarded-for') ?? undefined,
      userAgent: request.headers.get('user-agent') ?? undefined
    });

    return NextResponse.json(
      {
        message: 'Account temporarily locked due to repeated failed login attempts.',
        lockedUntil: lockState.lockedUntil
      },
      { status: 423 }
    );
  }

  const user = await findUserByEmail(body.email);
  const passwordHash = user?.passwordHash ?? demoPasswordHash;
  const passwordValid = verifyPassword(body.password, passwordHash);

  if (!passwordValid) {
    const failed = await registerFailedLoginAttempt(body.email);
    const policy = getLockPolicy();

    await logAudit({
      userId: user?.id ?? 'demo-user',
      userEmail: body.email,
      action: 'auth.login.failed',
      entityType: 'auth',
      entityId: body.email,
      changes: {
        failedCount: { before: null, after: failed.failedCount },
        maxAttempts: { before: null, after: policy.maxAttempts }
      },
      ipAddress: request.headers.get('x-forwarded-for') ?? undefined,
      userAgent: request.headers.get('user-agent') ?? undefined
    });

    if (failed.isLocked) {
      return NextResponse.json(
        {
          message: 'Account temporarily locked due to repeated failed login attempts.',
          lockedUntil: failed.lockedUntil
        },
        { status: 423 }
      );
    }

    return NextResponse.json({ message: 'Invalid credentials.' }, { status: 401 });
  }

  if (isOtpEnabled() && !verifyOtpCode(body.otp)) {
    const failed = await registerFailedLoginAttempt(body.email);

    await logAudit({
      userId: user?.id ?? 'demo-user',
      userEmail: body.email,
      action: 'auth.login.otp_failed',
      entityType: 'auth',
      entityId: body.email,
      changes: {
        failedCount: { before: null, after: failed.failedCount }
      },
      ipAddress: request.headers.get('x-forwarded-for') ?? undefined,
      userAgent: request.headers.get('user-agent') ?? undefined
    });

    return NextResponse.json({ message: 'Invalid OTP code.' }, { status: 401 });
  }

  await clearLoginAttemptState(body.email);

  const response = NextResponse.json(
    {
      message: 'Login successful.',
      user: {
        id: user?.id ?? 'demo-user',
        email: user?.email ?? body.email,
        role: 'manager',
        companyId: 'demo-company'
      }
    },
    { status: 200 }
  );

  const issuedResponse = await issueAuthCookies(
    {
      sub: user?.id ?? 'demo-user',
      role: 'manager',
      companyId: 'demo-company'
    },
    response
  );

  const refreshToken = issuedResponse.cookies.get('refresh_token')?.value;

  if (user && refreshToken) {
    await createAuthSession({
      userId: user.id,
      refreshTokenHash: hashToken(refreshToken),
      userAgent: request.headers.get('user-agent') ?? undefined,
      ipAddress: request.headers.get('x-forwarded-for') ?? undefined,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    await logAudit({
      userId: user.id,
      userEmail: user.email,
      action: 'auth.login.success',
      entityType: 'auth',
      entityId: user.id,
      changes: {
        otpEnabled: { before: null, after: isOtpEnabled() }
      },
      ipAddress: request.headers.get('x-forwarded-for') ?? undefined,
      userAgent: request.headers.get('user-agent') ?? undefined
    });
  }

  return issuedResponse;
}
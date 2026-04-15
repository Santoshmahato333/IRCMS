import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { createPasswordResetToken, findUserByEmail } from '@ircms/db';
import { hashToken } from '@/lib/auth/hashing';
import { logAudit } from '@/lib/audit';
import { enforceRateLimit } from '@/lib/security/request';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';


export async function POST(request: Request) {
  const limited = enforceRateLimit(request, 'auth:forgot-password', 10, 60_000);
  if (limited) {
    return limited;
  }

  const body = (await request.json().catch(() => null)) as { email?: string } | null;

  if (!body?.email) {
    return NextResponse.json({ message: 'Email is required.' }, { status: 400 });
  }

  const user = await findUserByEmail(body.email);

  if (user) {
    const rawToken = `${randomUUID()}${randomUUID().replace(/-/g, '')}`;
    await createPasswordResetToken(user.id, hashToken(rawToken), new Date(Date.now() + 30 * 60 * 1000));

    await logAudit({
      userId: user.id,
      userEmail: user.email,
      action: 'auth.forgot_password',
      entityType: 'auth',
      entityId: user.id,
      changes: {
        resetRequested: { before: null, after: true }
      },
      ipAddress: request.headers.get('x-forwarded-for') ?? undefined,
      userAgent: request.headers.get('user-agent') ?? undefined
    });
  }

  return NextResponse.json({ message: 'If the account exists, a reset link has been queued.' }, { status: 200 });
}
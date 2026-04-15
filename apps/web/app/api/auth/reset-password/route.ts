import { NextResponse } from 'next/server';
import {
  findValidPasswordResetToken,
  markPasswordResetTokenUsed,
  revokeAuthSessionsByUserId,
  updateUserPassword
} from '@ircms/db';
import { hashPassword } from '@/lib/auth/credentials';
import { hashToken } from '@/lib/auth/hashing';
import { validatePasswordStrength } from '@/lib/auth/policy';
import { logAudit } from '@/lib/audit';
import { enforceRateLimit } from '@/lib/security/request';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';


export async function POST(request: Request) {
  const limited = enforceRateLimit(request, 'auth:reset-password', 10, 60_000);
  if (limited) {
    return limited;
  }

  const body = (await request.json().catch(() => null)) as { token?: string; password?: string } | null;

  if (!body?.token || !body.password) {
    return NextResponse.json({ message: 'Token and password are required.' }, { status: 400 });
  }

  const strength = validatePasswordStrength(body.password);
  if (!strength.valid) {
    return NextResponse.json({ message: strength.message }, { status: 400 });
  }

  const tokenRecord = await findValidPasswordResetToken(hashToken(body.token));
  if (!tokenRecord) {
    return NextResponse.json({ message: 'Invalid or expired reset token.' }, { status: 400 });
  }

  await updateUserPassword(tokenRecord.user.id, hashPassword(body.password));
  await markPasswordResetTokenUsed(tokenRecord.id);
  await revokeAuthSessionsByUserId(tokenRecord.user.id);

  await logAudit({
    userId: tokenRecord.user.id,
    userEmail: tokenRecord.user.email,
    action: 'auth.reset_password',
    entityType: 'auth',
    entityId: tokenRecord.user.id,
    changes: {
      resetCompleted: { before: null, after: true }
    },
    ipAddress: request.headers.get('x-forwarded-for') ?? undefined,
    userAgent: request.headers.get('user-agent') ?? undefined
  });

  return NextResponse.json({ message: 'Password reset completed.' }, { status: 200 });
}
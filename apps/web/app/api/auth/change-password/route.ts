import { NextResponse } from 'next/server';
import { findUserById, revokeAuthSessionsByUserId, updateUserPassword } from '@ircms/db';
import { getAuthContextFromRequest } from '@/lib/auth/request-permissions';
import { hashPassword, verifyPassword } from '@/lib/auth/credentials';
import { validatePasswordStrength } from '@/lib/auth/policy';
import { logAudit } from '@/lib/audit';
import { enforceRateLimit } from '@/lib/security/request';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';


async function handleChangePassword(request: Request) {
  const limited = enforceRateLimit(request, 'auth:change-password', 10, 60_000);
  if (limited) {
    return limited;
  }

  const auth = await getAuthContextFromRequest(request);
  if (!auth) {
    return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { currentPassword?: string; newPassword?: string } | null;

  if (!body?.currentPassword || !body.newPassword) {
    return NextResponse.json({ message: 'Current and new passwords are required.' }, { status: 400 });
  }

  const strength = validatePasswordStrength(body.newPassword);
  if (!strength.valid) {
    return NextResponse.json({ message: strength.message }, { status: 400 });
  }

  const user = await findUserById(auth.userId);
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
  }

  if (!verifyPassword(body.currentPassword, user.passwordHash)) {
    return NextResponse.json({ message: 'Current password is incorrect.' }, { status: 401 });
  }

  await updateUserPassword(user.id, hashPassword(body.newPassword));
  await revokeAuthSessionsByUserId(user.id);

  await logAudit({
    userId: user.id,
    userEmail: user.email,
    action: 'auth.change_password',
    entityType: 'auth',
    entityId: user.id,
    changes: {
      sessionRevoked: { before: null, after: true }
    },
    ipAddress: request.headers.get('x-forwarded-for') ?? undefined,
    userAgent: request.headers.get('user-agent') ?? undefined
  });

  return NextResponse.json({ message: 'Password changed.' }, { status: 200 });
}

export async function PATCH(request: Request) {
  return handleChangePassword(request);
}

export async function POST(request: Request) {
  return handleChangePassword(request);
}
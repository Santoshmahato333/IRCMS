import type { UserRole } from '@ircms/shared';
import { AUTH_COOKIE_NAMES, getAuthTokenFromRequest } from '@/lib/auth/http';
import { verifyJWT } from '@/lib/auth/jwt';
import { hasPermission, type Permission } from '@/lib/auth/permissions';

type AuthContext = {
  userId: string;
  role: UserRole;
  companyId?: string;
};

function isUserRole(value: string | undefined): value is UserRole {
  return value === 'admin'
    || value === 'manager'
    || value === 'compliance_officer'
    || value === 'auditor'
    || value === 'staff'
    || value === 'expert';
}

export async function getAuthContextFromRequest(request: Request): Promise<AuthContext | null> {
  const accessToken = getAuthTokenFromRequest(request, AUTH_COOKIE_NAMES.accessToken);

  if (!accessToken) {
    return null;
  }

  try {
    const payload = await verifyJWT(accessToken);

    if (!isUserRole(payload.role)) {
      return null;
    }

    return {
      userId: payload.sub,
      role: payload.role,
      companyId: payload.companyId
    };
  } catch {
    return null;
  }
}

export async function enforcePermission(request: Request, permission: Permission) {
  const auth = await getAuthContextFromRequest(request);

  if (!auth) {
    return {
      ok: false as const,
      response: Response.json({ message: 'Unauthorized.' }, { status: 401 })
    };
  }

  if (!hasPermission(auth.role, permission)) {
    return {
      ok: false as const,
      response: Response.json({ message: 'Forbidden.' }, { status: 403 })
    };
  }

  return {
    ok: true as const,
    auth
  };
}

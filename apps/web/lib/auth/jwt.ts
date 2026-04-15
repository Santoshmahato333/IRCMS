export type JwtPayload = {
  sub: string;
  role: string;
  companyId?: string;
};

type TokenPayload = JwtPayload & {
  exp: number;
  iat: number;
  type: 'access' | 'refresh';
};

const encoder = new TextEncoder();

function base64UrlEncode(value: string | Uint8Array): string {
  const bytes = typeof value === 'string' ? encoder.encode(value) : value;
  let binary = '';

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return Buffer.from(binary, 'binary')
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(value: string): string {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
}

async function getKey() {
  const secret = process.env.JWT_SECRET ?? 'dev-only-ircms-secret-key-change-me';
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

function getExpirySeconds(type: TokenPayload['type']): number {
  if (type === 'refresh') {
    return 7 * 24 * 60 * 60;
  }

  return 15 * 60;
}

export async function signJWT(payload: JwtPayload, type: TokenPayload['type'] = 'access'): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const tokenPayload: TokenPayload = {
    ...payload,
    type,
    iat: now,
    exp: now + getExpirySeconds(type)
  };

  const header = { alg: 'HS256', typ: 'JWT' };
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(tokenPayload));
  const data = `${encodedHeader}.${encodedPayload}`;
  const key = await getKey();
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  const encodedSignature = base64UrlEncode(new Uint8Array(signature));

  return `${data}.${encodedSignature}`;
}

export async function verifyJWT(_token: string): Promise<JwtPayload> {
  const [encodedHeader, encodedPayload, encodedSignature] = _token.split('.');

  if (!encodedHeader || !encodedPayload || !encodedSignature) {
    throw new Error('Invalid token format');
  }

  const data = `${encodedHeader}.${encodedPayload}`;
  const key = await getKey();
  const signatureBytes = Uint8Array.from(atob(encodedSignature.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0));
  const verified = await crypto.subtle.verify('HMAC', key, signatureBytes, encoder.encode(data));

  if (!verified) {
    throw new Error('Invalid token signature');
  }

  const payload = JSON.parse(base64UrlDecode(encodedPayload)) as TokenPayload;

  if (payload.exp * 1000 <= Date.now()) {
    throw new Error('Token expired');
  }

  return {
    sub: payload.sub,
    role: payload.role,
    companyId: payload.companyId
  };
}
import assert from 'node:assert/strict';
import test from 'node:test';

import { hashPassword, verifyPassword } from '../lib/auth/credentials.ts';
import { signJWT, verifyJWT } from '../lib/auth/jwt.ts';
import { clearAuthCookies, issueAuthCookies } from '../app/api/auth/_lib.ts';
import { buildCookieOptions, createSessionTokens } from '../lib/auth/session.ts';
import { getAuthTokenFromRequest } from '../lib/auth/http.ts';
import { assertCsrfToken, isMutationMethod } from '../lib/security/csrf.ts';
import { enforceMutationSecurity, enforceRateLimit, getRequestFingerprint } from '../lib/security/request.ts';
import { rateLimit } from '../lib/security/rate-limit.ts';
import { calculateScore } from '../../../packages/score-engine/src/index.ts';

function createResponseMock() {
  const cookies = new Map();

  return {
    cookies: {
      set(name, value) {
        cookies.set(name, value);
      },
      get(name) {
        const value = cookies.get(name);
        return value === undefined ? undefined : { value };
      }
    }
  };
}

test('password credentials hash and verify deterministically', () => {
  const hash = hashPassword('CorrectHorseBatteryStaple');

  assert.equal(hash.startsWith('scrypt:'), true);
  assert.equal(verifyPassword('CorrectHorseBatteryStaple', hash), true);
  assert.equal(verifyPassword('wrong-password', hash), false);
});

test('password credentials reject non-prefixed hashes', () => {
  assert.equal(verifyPassword('password', 'not-a-hash'), false);
});

test('JWT helpers sign and verify payloads', async () => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'unit-test-secret';

  try {
    const token = await signJWT({ sub: 'user-123', role: 'admin', companyId: 'company-9' });
    const payload = await verifyJWT(token);

    assert.deepEqual(payload, {
      sub: 'user-123',
      role: 'admin',
      companyId: 'company-9'
    });
  } finally {
    if (previousSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousSecret;
    }
  }
});

test('session token creation returns access, refresh, and csrf tokens', async () => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'unit-test-secret';

  try {
    const tokens = await createSessionTokens({ sub: 'user-123', role: 'viewer' });

    assert.equal(typeof tokens.accessToken, 'string');
    assert.equal(typeof tokens.refreshToken, 'string');
    assert.equal(typeof tokens.csrfToken, 'string');
    assert.ok(tokens.csrfToken.length >= 32);

    const accessPayload = await verifyJWT(tokens.accessToken);
    const refreshPayload = await verifyJWT(tokens.refreshToken);

    assert.deepEqual(accessPayload, { sub: 'user-123', role: 'viewer', companyId: undefined });
    assert.deepEqual(refreshPayload, { sub: 'user-123', role: 'viewer', companyId: undefined });
  } finally {
    if (previousSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousSecret;
    }
  }
});

test('cookie and csrf helpers read request state consistently', () => {
  const request = new Request('https://ircms.test/api', {
    headers: {
      cookie: 'access_token=abc123; refresh_token=def456; csrf_token=csrf-789',
      'x-csrf-token': 'csrf-789'
    }
  });

  assert.equal(getAuthTokenFromRequest(request, 'access_token'), 'abc123');
  assert.equal(getAuthTokenFromRequest(request, 'refresh_token'), 'def456');
  assert.equal(getAuthTokenFromRequest(request, 'missing_token'), undefined);
  assert.equal(isMutationMethod('post'), true);
  assert.equal(isMutationMethod('GET'), false);
  assert.equal(assertCsrfToken(request), null);
});

test('csrf helper rejects mismatched tokens', () => {
  const request = new Request('https://ircms.test/api', {
    headers: {
      cookie: 'csrf_token=csrf-123',
      'x-csrf-token': 'csrf-999'
    }
  });

  const response = assertCsrfToken(request);

  assert.ok(response);
  assert.equal(response?.status, 403);
});

test('cookie options use strict http-only semantics', () => {
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';

  try {
    const options = buildCookieOptions(900);

    assert.deepEqual(options, {
      httpOnly: true,
      sameSite: 'strict',
      secure: true,
      path: '/',
      maxAge: 900
    });
  } finally {
    if (previousNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = previousNodeEnv;
    }
  }
});

test('auth cookie helper issues and clears cookies', async () => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'unit-test-secret';

  try {
    const response = createResponseMock();
    const issued = await issueAuthCookies({ sub: 'user-123', role: 'manager' }, response);

    assert.equal(Boolean(issued.cookies.get('access_token')?.value), true);
    assert.equal(Boolean(issued.cookies.get('refresh_token')?.value), true);
    assert.equal(Boolean(issued.cookies.get('csrf_token')?.value), true);

    const cleared = clearAuthCookies(createResponseMock());

    assert.equal(cleared.cookies.get('access_token')?.value, '');
    assert.equal(cleared.cookies.get('refresh_token')?.value, '');
    assert.equal(cleared.cookies.get('csrf_token')?.value, '');
  } finally {
    if (previousSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousSecret;
    }
  }
});

test('request security helpers fingerprint and enforce CSRF on mutations', () => {
  const request = new Request('https://ircms.test/api', {
    method: 'POST',
    headers: {
      'x-forwarded-for': '10.0.0.25',
      'user-agent': 'Copilot Test Client',
      cookie: 'csrf_token=csrf-123',
      'x-csrf-token': 'csrf-123'
    }
  });

  assert.equal(getRequestFingerprint(request), '10.0.0.25:Copilot Test Client');
  assert.equal(enforceRateLimit(request, 'auth:test', 1, 60_000), null);
  assert.equal(enforceMutationSecurity(request, 'auth:test-csrf', 1, 60_000), null);
});

test('request security helper rejects missing csrf on mutation', () => {
  const request = new Request('https://ircms.test/api', {
    method: 'PATCH',
    headers: {
      'x-forwarded-for': '10.0.0.25',
      'user-agent': 'Copilot Test Client',
      cookie: 'csrf_token=csrf-123'
    }
  });

  const response = enforceMutationSecurity(request, 'auth:test-csrf-miss', 1, 60_000);

  assert.ok(response);
  assert.equal(response?.status, 403);
});

test('rate limiting blocks requests after the limit and resets after the window', () => {
  const originalNow = Date.now;

  try {
    let callIndex = 0;
    Date.now = () => {
      callIndex += 1;

      if (callIndex <= 3) {
        return 1_000;
      }

      return 6_500;
    };

    const first = rateLimit('login:test-user', 2, 5_000);
    const second = rateLimit('login:test-user', 2, 5_000);
    const third = rateLimit('login:test-user', 2, 5_000);
    const reset = rateLimit('login:test-user', 2, 5_000);

    assert.deepEqual(first, { allowed: true, remaining: 1, resetAt: 6_000 });
    assert.deepEqual(second, { allowed: true, remaining: 0, resetAt: 6_000 });
    assert.deepEqual(third, { allowed: false, remaining: 0, resetAt: 6_000 });
    assert.deepEqual(reset, { allowed: true, remaining: 1, resetAt: 11_500 });
  } finally {
    Date.now = originalNow;
  }
});

test('score calculation returns ipo ready when all domains pass and there are no active flags', () => {
  const checklistInstances = [
    { status: 'pass', template: { domainNumber: 1 } },
    { status: 'pass', template: { domainNumber: 2 } },
    { status: 'pass', template: { domainNumber: 3 } },
    { status: 'pass', template: { domainNumber: 4 } },
    { status: 'pass', template: { domainNumber: 5 } },
    { status: 'pass', template: { domainNumber: 6 } },
    { status: 'pass', template: { domainNumber: 7 } }
  ];

  const result = calculateScore(checklistInstances, []);

  assert.equal(result.overallScore, 100);
  assert.equal(result.baseScore, 100);
  assert.equal(result.penaltyMultiplier, 1);
  assert.equal(result.status, 'ipo_ready');
  assert.equal(result.criticalFlagCount, 0);
});

test('score calculation applies penalties and disqualifies on disqualifier flags', () => {
  const result = calculateScore(
    [
      { status: 'pass', template: { domainNumber: 1 } },
      { status: 'fail', template: { domainNumber: 2 } }
    ],
    [
      { severity: 'critical', status: 'open', rule: { isDisqualifier: true } }
    ]
  );

  assert.equal(result.status, 'disqualified');
  assert.equal(result.criticalFlagCount, 1);
  assert.equal(result.penaltyMultiplier, 0.9);
});
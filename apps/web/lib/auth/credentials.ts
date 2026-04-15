import { createHash, timingSafeEqual } from 'crypto';

const HASH_PREFIX = 'scrypt:';

export function hashPassword(password: string): string {
  const salt = 'ircms-dev-salt';
  const digest = createHash('sha256').update(`${salt}:${password}`).digest('hex');
  return `${HASH_PREFIX}${digest}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash.startsWith(HASH_PREFIX)) {
    return false;
  }

  const actualHash = Buffer.from(storedHash.slice(HASH_PREFIX.length), 'hex');
  const expectedHash = Buffer.from(createHash('sha256').update(`ircms-dev-salt:${password}`).digest('hex'), 'hex');

  return actualHash.length === expectedHash.length && timingSafeEqual(actualHash, expectedHash);
}
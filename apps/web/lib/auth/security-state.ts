import { mkdir, readFile, rename, stat, writeFile } from 'fs/promises';
import path from 'path';

type AuthAttemptState = {
  failedCount: number;
  lockedUntil: string | null;
  lastFailureAt: string | null;
};

type StoreShape = {
  loginAttempts: Record<string, AuthAttemptState>;
};

const ROOT_DIR = path.resolve(process.cwd(), '.storage');
const STORE_FILE = path.join(ROOT_DIR, 'auth-security.json');
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

async function ensureStore() {
  await mkdir(ROOT_DIR, { recursive: true });

  try {
    await stat(STORE_FILE);
  } catch {
    const initial: StoreShape = { loginAttempts: {} };
    await writeFile(STORE_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

async function readStore(): Promise<StoreShape> {
  await ensureStore();
  const raw = await readFile(STORE_FILE, 'utf8');

  try {
    const parsed = JSON.parse(raw) as StoreShape;
    return parsed.loginAttempts ? parsed : { loginAttempts: {} };
  } catch {
    return { loginAttempts: {} };
  }
}

async function writeStore(store: StoreShape) {
  const tmp = `${STORE_FILE}.${Date.now()}.tmp`;
  await writeFile(tmp, JSON.stringify(store, null, 2), 'utf8');
  await rename(tmp, STORE_FILE);
}

export async function getLoginAttemptState(email: string) {
  const store = await readStore();
  const key = normalizeEmail(email);
  const state = store.loginAttempts[key];

  if (!state) {
    return {
      failedCount: 0,
      lockedUntil: null as string | null,
      isLocked: false
    };
  }

  const now = Date.now();
  const lockedUntil = state.lockedUntil ? new Date(state.lockedUntil).getTime() : null;
  const isLocked = lockedUntil !== null && lockedUntil > now;

  return {
    failedCount: state.failedCount,
    lockedUntil: state.lockedUntil,
    isLocked
  };
}

export async function registerFailedLoginAttempt(email: string) {
  const store = await readStore();
  const key = normalizeEmail(email);
  const existing = store.loginAttempts[key] ?? {
    failedCount: 0,
    lockedUntil: null,
    lastFailureAt: null
  };

  const nextCount = existing.failedCount + 1;
  const shouldLock = nextCount >= MAX_ATTEMPTS;
  const lockedUntil = shouldLock ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : existing.lockedUntil;

  store.loginAttempts[key] = {
    failedCount: nextCount,
    lockedUntil,
    lastFailureAt: new Date().toISOString()
  };

  await writeStore(store);

  return {
    failedCount: nextCount,
    lockedUntil,
    isLocked: shouldLock
  };
}

export async function clearLoginAttemptState(email: string) {
  const store = await readStore();
  const key = normalizeEmail(email);

  if (key in store.loginAttempts) {
    delete store.loginAttempts[key];
    await writeStore(store);
  }
}

export function getLockPolicy() {
  return {
    maxAttempts: MAX_ATTEMPTS,
    lockMinutes: LOCK_MINUTES
  };
}

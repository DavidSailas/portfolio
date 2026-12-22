import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/**
 * Admin sign-in. Accounts live in the MySQL table `admin_users`.
 * Only one secret stays in the environment:
 *   SESSION_SECRET  long random string used to sign the login cookie
 */
const COOKIE_NAME = 'portfolio_admin';
const SESSION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function hasSessionSecret(): boolean {
  return (process.env.SESSION_SECRET ?? '').length >= 24;
}

function safeEqual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Returns "scrypt:<salt>:<hash>" (the same format scripts/hash-password.mjs prints). */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split(':');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const expected = Buffer.from(hash, 'hex');
  if (expected.length === 0) return false;
  return safeEqual(scryptSync(password, salt, expected.length), expected);
}

let placeholderHash: string | null = null;

/** Spends the same time as a real check, so unknown emails can't be told apart by speed. */
export function burnPasswordCheck(password: string) {
  if (!placeholderHash) placeholderHash = hashPassword('placeholder-password');
  verifyPassword(password, placeholderHash);
}

/** Short fingerprint of a password hash: changing the password signs out old sessions. */
export function fingerprint(passwordHash: string): string {
  return createHash('sha256').update(passwordHash).digest('hex').slice(0, 16);
}

function sign(payload: string): string {
  return createHmac('sha256', process.env.SESSION_SECRET ?? '').update(payload).digest('base64url');
}

export function createSessionToken(userId: number, passwordHash: string): string {
  const payload = Buffer.from(
    JSON.stringify({ u: userId, f: fingerprint(passwordHash), exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS }),
  ).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (header ?? '').split(';')) {
    const index = part.indexOf('=');
    if (index > 0) out[part.slice(0, index).trim()] = part.slice(index + 1).trim();
  }
  return out;
}

/** Checks the cookie's signature and expiry. The database check happens in lib/admins.ts. */
export function readSessionToken(request: Request): { userId: number; fingerprint: string } | null {
  if (!hasSessionSecret()) return null;
  const token = parseCookies(request.headers.get('cookie'))[COOKIE_NAME];
  if (!token) return null;

  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  if (!safeEqual(Buffer.from(signature), Buffer.from(sign(payload)))) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { u?: number; f?: string; exp?: number };
    if (!data.u || !data.f || !data.exp || data.exp < Date.now() / 1000) return null;
    return { userId: data.u, fingerprint: data.f };
  } catch {
    return null;
  }
}

export function sessionCookie(token: string): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secure}`;
}

export function clearedCookie(): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`;
}

/** Rejects requests that come from another website (extra CSRF protection). */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// ---- Basic brute-force protection (per server instance) ----
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export function clientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

export function isLockedOut(ip: string): boolean {
  const entry = attempts.get(ip);
  if (!entry) return false;
  if (entry.resetAt < Date.now()) {
    attempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

export function recordFailure(ip: string) {
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt < Date.now()) attempts.set(ip, { count: 1, resetAt: Date.now() + WINDOW_MS });
  else entry.count += 1;
}

export function clearFailures(ip: string) {
  attempts.delete(ip);
}

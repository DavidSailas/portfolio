import { json } from '../../../lib/api';
import { findAdminByEmail, seedAdminFromEnv } from '../../../lib/admins';
import {
  burnPasswordCheck,
  clearFailures,
  clientIp,
  createSessionToken,
  hasSessionSecret,
  isLockedOut,
  recordFailure,
  sameOrigin,
  sessionCookie,
  verifyPassword,
} from '../../../lib/auth';
import { ensureSchema, getPool } from '../../../lib/db';

export async function POST(request: Request) {
  const pool = getPool();
  if (!hasSessionSecret() || !pool) return json({ error: 'Admin login is not configured yet.' }, 503);
  if (!sameOrigin(request)) return json({ error: 'Blocked cross-site request.' }, 403);

  const ip = clientIp(request);
  if (isLockedOut(ip)) return json({ error: 'Too many attempts. Please try again in 15 minutes.' }, 429);

  let body: { email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  try {
    await ensureSchema(pool);
    await seedAdminFromEnv(pool);

    const account = email ? await findAdminByEmail(pool, email) : null;
    let ok = false;
    if (account) ok = verifyPassword(password, account.password_hash);
    else burnPasswordCheck(password);

    if (!account || !ok) {
      recordFailure(ip);
      return json({ error: 'Incorrect email or password.' }, 401);
    }

    clearFailures(ip);
    await pool.execute('UPDATE admin_users SET last_login_at = NOW() WHERE id = ?', [account.id]);

    return new Response(JSON.stringify({ ok: true, email: account.email }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
        'Set-Cookie': sessionCookie(createSessionToken(account.id, account.password_hash)),
      },
    });
  } catch (error) {
    console.error('[admin login]', error);
    return json({ error: 'Could not reach the database. Check your DB_* settings.' }, 500);
  }
}

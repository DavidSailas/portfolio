import type { RowDataPacket } from 'mysql2/promise';
import { admin, json, readJson, toId } from '../../../lib/api';
import { createSessionToken, hashPassword, sessionCookie, verifyPassword } from '../../../lib/auth';
import { HttpError } from '../../../lib/errors';
import type { AdminUser } from '../../../lib/types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkPassword(password: unknown): string {
  if (typeof password !== 'string' || password.length < 10) throw new HttpError(400, 'Use a password with at least 10 characters.');
  if (password.length > 128) throw new HttpError(400, 'That password is too long (max 128 characters).');
  return password;
}

/** List admin accounts. */
export const GET = admin(async (_request, pool, me) => {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, email, created_at, last_login_at FROM admin_users ORDER BY id ASC',
  );
  const users: AdminUser[] = rows.map((r) => ({
    id: r.id,
    email: r.email,
    createdAt: r.created_at,
    lastLoginAt: r.last_login_at,
    isYou: r.id === me.id,
  }));
  return json(users);
});

/** Add another admin. */
export const POST = admin(async (request, pool) => {
  const body = await readJson<{ email?: unknown; password?: unknown }>(request);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!EMAIL_PATTERN.test(email) || email.length > 190) throw new HttpError(400, 'Enter a valid email address.');
  const password = checkPassword(body.password);

  try {
    await pool.execute('INSERT INTO admin_users (email, password_hash) VALUES (?, ?)', [email, hashPassword(password)]);
  } catch (error) {
    if ((error as { code?: string }).code === 'ER_DUP_ENTRY') throw new HttpError(409, 'That email already has an account.');
    throw error;
  }
  return json({ ok: true });
});

/** Change your own password. */
export const PUT = admin(async (request, pool, me) => {
  const body = await readJson<{ currentPassword?: unknown; newPassword?: unknown }>(request);
  const current = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  if (!verifyPassword(current, me.password_hash)) throw new HttpError(400, 'Your current password is incorrect.');

  const next = checkPassword(body.newPassword);
  if (next === current) throw new HttpError(400, 'Choose a different password from the current one.');

  const newHash = hashPassword(next);
  await pool.execute('UPDATE admin_users SET password_hash = ? WHERE id = ?', [newHash, me.id]);

  // The old cookie stops working after a password change, so hand back a fresh one.
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'Set-Cookie': sessionCookie(createSessionToken(me.id, newHash)),
    },
  });
});

/** Remove another admin (never yourself, never the last one). */
export const DELETE = admin(async (request, pool, me) => {
  const { id } = await readJson<{ id?: unknown }>(request);
  const targetId = toId(id);
  if (targetId === me.id) throw new HttpError(400, 'You cannot delete your own account.');

  const [rows] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS n FROM admin_users');
  if (rows[0].n <= 1) throw new HttpError(400, 'At least one admin account must remain.');

  await pool.execute('DELETE FROM admin_users WHERE id = ?', [targetId]);
  return json({ ok: true });
});

import type { Pool, RowDataPacket } from 'mysql2/promise';
import { fingerprint, readSessionToken } from './auth';

export interface AdminRow {
  id: number;
  email: string;
  password_hash: string;
}

/**
 * First run only: if the admin_users table is empty and ADMIN_EMAIL +
 * ADMIN_PASSWORD_HASH are set in the environment, create the first account
 * from them. After that, accounts are managed in /admin -> Account.
 */
export async function seedAdminFromEnv(pool: Pool): Promise<void> {
  const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  const hash = (process.env.ADMIN_PASSWORD_HASH ?? '').trim();
  if (!email || !hash.startsWith('scrypt:')) return;

  const [rows] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS n FROM admin_users');
  if (rows[0].n > 0) return;

  try {
    await pool.execute('INSERT INTO admin_users (email, password_hash) VALUES (?, ?)', [email, hash]);
  } catch {
    /* another request created it first: fine */
  }
}

export async function findAdminByEmail(pool: Pool, email: string): Promise<AdminRow | null> {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, email, password_hash FROM admin_users WHERE email = ? LIMIT 1',
    [email.trim().toLowerCase()],
  );
  return rows.length ? (rows[0] as AdminRow) : null;
}

/** The signed-in admin for this request, or null (also null after a password change or deletion). */
export async function currentAdmin(request: Request, pool: Pool): Promise<AdminRow | null> {
  const token = readSessionToken(request);
  if (!token) return null;

  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, email, password_hash FROM admin_users WHERE id = ? LIMIT 1',
    [token.userId],
  );
  if (rows.length === 0) return null;

  const row = rows[0] as AdminRow;
  return fingerprint(row.password_hash) === token.fingerprint ? row : null;
}

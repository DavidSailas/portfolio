import type { RowDataPacket } from 'mysql2/promise';
import { json } from '../../../lib/api';
import { currentAdmin, seedAdminFromEnv } from '../../../lib/admins';
import { hasSessionSecret } from '../../../lib/auth';
import { ensureSchema, getPool } from '../../../lib/db';
import type { SessionInfo } from '../../../lib/types';

export async function GET(request: Request) {
  const pool = getPool();
  if (!hasSessionSecret() || !pool) {
    const info: SessionInfo = { configured: false, authenticated: false };
    return json(info);
  }

  try {
    await ensureSchema(pool);
    await seedAdminFromEnv(pool);

    const me = await currentAdmin(request, pool);
    if (me) {
      const info: SessionInfo = { configured: true, authenticated: true, email: me.email };
      return json(info);
    }

    const [rows] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS n FROM admin_users');
    const info: SessionInfo = { configured: true, authenticated: false, needsAdmin: rows[0].n === 0 };
    return json(info);
  } catch (error) {
    console.error('[admin session]', error);
    const info: SessionInfo = { configured: true, authenticated: false, databaseError: true };
    return json(info);
  }
}

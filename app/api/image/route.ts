import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '../../lib/db';

/** Public: serves an uploaded image stored in MySQL. Usage: /api/image?id=12 */
export async function GET(request: Request) {
  const id = Number(new URL(request.url).searchParams.get('id'));
  const pool = getPool();
  if (!Number.isInteger(id) || id <= 0 || !pool) return new Response('Not found', { status: 404 });

  try {
    const [rows] = await pool.query<RowDataPacket[]>('SELECT mime, data FROM images WHERE id = ?', [id]);
    if (rows.length === 0) return new Response('Not found', { status: 404 });

    return new Response(new Uint8Array(rows[0].data as Buffer), {
      headers: {
        'Content-Type': rows[0].mime,
        // Every upload gets a new id, so the file never changes: cache it for a year.
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Unavailable', { status: 503 });
  }
}

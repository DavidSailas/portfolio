import type { Pool, ResultSetHeader } from 'mysql2/promise';
import { HttpError } from './errors';

const MAX_BYTES = 4 * 1024 * 1024; // keeps us under MySQL's default max_allowed_packet

/** Detects the real image type from the file's first bytes (never trust the filename). */
function sniffImage(buf: Buffer): string | null {
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (buf.length > 8 && buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') return 'image/png';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  return null;
}

/** Saves an uploaded image in the database and returns its id. */
export async function storeImage(pool: Pool, file: File): Promise<number> {
  if (file.size > MAX_BYTES) throw new HttpError(413, 'That image is too large (max 4 MB).');
  const buf = Buffer.from(await file.arrayBuffer());
  const mime = sniffImage(buf);
  if (!mime) throw new HttpError(400, 'Only JPG, PNG, or WebP images are allowed.');

  const [result] = await pool.execute<ResultSetHeader>('INSERT INTO images (mime, data) VALUES (?, ?)', [mime, buf]);
  return result.insertId;
}

export async function deleteImage(pool: Pool, id: number | null | undefined) {
  if (!id) return;
  await pool.execute('DELETE FROM images WHERE id = ?', [id]);
}

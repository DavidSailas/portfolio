import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { admin, formFile, formString, json, readJson, refreshSite, toId } from '../../../lib/api';
import { HttpError } from '../../../lib/errors';
import { deleteImage, storeImage } from '../../../lib/images';
import { mapPhoto } from '../../../lib/mappers';

export const GET = admin(async (_request, pool) => {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM gallery_photos ORDER BY sort_order ASC, id ASC');
  return json(rows.map(mapPhoto));
});

export const POST = admin(async (request, pool) => {
  const form = await request.formData();
  const file = formFile(form, 'file');
  const caption = formString(form, 'caption').slice(0, 200);
  if (!file) throw new HttpError(400, 'Choose a photo first.');
  if (!caption) throw new HttpError(400, 'Add a short caption.');

  const imageId = await storeImage(pool, file);
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM gallery_photos',
    );
    await pool.execute('INSERT INTO gallery_photos (image_id, caption, alt, sort_order) VALUES (?, ?, ?, ?)', [
      imageId,
      caption,
      caption,
      rows[0].next,
    ]);
  } catch (error) {
    await deleteImage(pool, imageId);
    throw error;
  }

  refreshSite();
  return json({ ok: true });
});

export const PATCH = admin(async (request, pool) => {
  const body = await readJson<{ id?: unknown; caption?: unknown; order?: unknown }>(request);

  if (Array.isArray(body.order)) {
    const ids = body.order.map(toId);
    for (let i = 0; i < ids.length; i += 1) {
      await pool.execute('UPDATE gallery_photos SET sort_order = ? WHERE id = ?', [i, ids[i]]);
    }
  } else {
    const caption = typeof body.caption === 'string' ? body.caption.trim().slice(0, 200) : '';
    if (!caption) throw new HttpError(400, 'The caption cannot be empty.');
    await pool.execute('UPDATE gallery_photos SET caption = ?, alt = ? WHERE id = ?', [caption, caption, toId(body.id)]);
  }

  refreshSite();
  return json({ ok: true });
});

export const DELETE = admin(async (request, pool) => {
  const { id } = await readJson<{ id?: unknown }>(request);
  const photoId = toId(id);

  const [rows] = await pool.query<RowDataPacket[]>('SELECT image_id FROM gallery_photos WHERE id = ?', [photoId]);
  const [result] = await pool.execute<ResultSetHeader>('DELETE FROM gallery_photos WHERE id = ?', [photoId]);
  if (result.affectedRows > 0) await deleteImage(pool, rows[0]?.image_id);

  refreshSite();
  return json({ ok: true });
});

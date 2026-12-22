import type { RowDataPacket } from 'mysql2/promise';
import { admin, json, readJson, refreshSite, toId } from '../../../lib/api';
import { HttpError } from '../../../lib/errors';
import { mapTestimonial } from '../../../lib/mappers';

export const GET = admin(async (_request, pool) => {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC');
  return json(rows.map(mapTestimonial));
});

function clean(body: { quote?: unknown; name?: unknown; title?: unknown }) {
  const quote = typeof body.quote === 'string' ? body.quote.trim() : '';
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 160) : '';
  if (!quote || !name) throw new HttpError(400, 'Add the quote and the person’s name.');
  if (quote.length > 600) throw new HttpError(400, 'The quote is too long (max 600 characters).');
  return { quote, name, title };
}

export const POST = admin(async (request, pool) => {
  const { quote, name, title } = clean(await readJson(request));
  const [rows] = await pool.query<RowDataPacket[]>('SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM testimonials');
  await pool.execute('INSERT INTO testimonials (quote, name, title, sort_order) VALUES (?, ?, ?, ?)', [
    quote,
    name,
    title,
    rows[0].next,
  ]);
  refreshSite();
  return json({ ok: true });
});

export const PUT = admin(async (request, pool) => {
  const body = await readJson<{ id?: unknown; quote?: unknown; name?: unknown; title?: unknown }>(request);
  const { quote, name, title } = clean(body);
  await pool.execute('UPDATE testimonials SET quote = ?, name = ?, title = ? WHERE id = ?', [quote, name, title, toId(body.id)]);
  refreshSite();
  return json({ ok: true });
});

export const DELETE = admin(async (request, pool) => {
  const { id } = await readJson<{ id?: unknown }>(request);
  await pool.execute('DELETE FROM testimonials WHERE id = ?', [toId(id)]);
  refreshSite();
  return json({ ok: true });
});

import type { RowDataPacket } from 'mysql2/promise';
import { admin, json, readJson, refreshSite } from '../../../lib/api';
import { HttpError } from '../../../lib/errors';
import { projects } from '../../../data/projects';
import { gallery } from '../../../data/gallery';

/** One-click import of the built-in projects / photos (only when the table is empty). */
export const POST = admin(async (request, pool) => {
  const { what } = await readJson<{ what?: unknown }>(request);

  if (what === 'projects') {
    const [rows] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS n FROM projects');
    if (rows[0].n > 0) throw new HttpError(409, 'Projects are already imported.');
    for (const p of projects) {
      await pool.execute(
        `INSERT INTO projects
          (title, description, category, tags, image_url, image_position, role, client, details, features,
           code_url, live_url, status, project_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.title,
          p.description,
          p.category,
          JSON.stringify(p.tags),
          p.image ?? null,
          p.imagePosition ?? 'top',
          p.role ?? null,
          p.client ?? null,
          p.details ?? null,
          JSON.stringify(p.features ?? []),
          p.codeUrl ?? null,
          p.liveUrl ?? null,
          p.status ?? (p.liveUrl ? 'live' : 'completed'),
          p.date,
        ],
      );
    }
  } else if (what === 'gallery') {
    const [rows] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS n FROM gallery_photos');
    if (rows[0].n > 0) throw new HttpError(409, 'Photos are already imported.');
    for (let i = 0; i < gallery.length; i += 1) {
      await pool.execute('INSERT INTO gallery_photos (image_url, caption, alt, sort_order) VALUES (?, ?, ?, ?)', [
        gallery[i].src,
        gallery[i].caption,
        gallery[i].alt,
        i,
      ]);
    }
  } else {
    throw new HttpError(400, 'Unknown import.');
  }

  refreshSite();
  return json({ ok: true });
});

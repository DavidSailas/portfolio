import type { Pool, RowDataPacket } from 'mysql2/promise';
import { admin, formFile, formString, isHttpUrl, json, readJson, refreshSite, toId } from '../../../lib/api';
import { HttpError } from '../../../lib/errors';
import { deleteImage, storeImage } from '../../../lib/images';
import { extraImageIds, mapProject } from '../../../lib/mappers';

const STATUSES = ['live', 'completed', 'in_progress', 'archived'];
const MAX_EXTRA_IMAGES = 6;

export const GET = admin(async (_request, pool) => {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM projects ORDER BY project_date DESC, id DESC');
  return json(rows.map(mapProject));
});

function lines(value: string, max: number, maxLength: number): string[] {
  return value
    .split('\n')
    .map((line) => line.trim().slice(0, maxLength))
    .filter(Boolean)
    .slice(0, max);
}

function parseForm(form: FormData) {
  const title = formString(form, 'title');
  const category = formString(form, 'category');
  const description = formString(form, 'description');
  const date = formString(form, 'date');
  const role = formString(form, 'role');
  const client = formString(form, 'client');
  const details = formString(form, 'details');
  const liveUrl = formString(form, 'live_url');
  const codeUrl = formString(form, 'code_url');
  const position = formString(form, 'image_position');
  const status = formString(form, 'status');

  if (!title || !category || !description) throw new HttpError(400, 'Title, category, and description are required.');
  if (title.length > 120 || category.length > 60 || description.length > 600) throw new HttpError(400, 'One of the fields is too long.');
  if (details.length > 4000) throw new HttpError(400, 'The overview is too long (max 4000 characters).');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new HttpError(400, 'Please choose a valid date.');
  if (liveUrl && !isHttpUrl(liveUrl)) throw new HttpError(400, 'The live link must start with http:// or https://');
  if (codeUrl && !isHttpUrl(codeUrl)) throw new HttpError(400, 'The code link must start with http:// or https://');
  if (status && !STATUSES.includes(status)) throw new HttpError(400, 'Unknown status.');

  const tags = Array.from(
    new Set(
      formString(form, 'tags')
        .split(',')
        .map((t) => t.trim().slice(0, 30))
        .filter(Boolean),
    ),
  ).slice(0, 12);

  return {
    title,
    category,
    description,
    tags: JSON.stringify(tags),
    date,
    role: role ? role.slice(0, 120) : null,
    client: client ? client.slice(0, 120) : null,
    details: details || null,
    features: JSON.stringify(lines(formString(form, 'features'), 12, 160)),
    liveUrl: liveUrl || null,
    codeUrl: codeUrl || null,
    status: status || null,
    visible: formString(form, 'visible') === '0' ? 0 : 1,
    position: position === 'center' || position === 'bottom' ? position : 'top',
  };
}

/** New extra screenshots uploaded with the form. */
function extraFiles(form: FormData): File[] {
  return form.getAll('extras').filter((v): v is File => v instanceof File && v.size > 0);
}

/** Ids (of the project's current extra screenshots) that the form wants to keep. */
function keptIds(form: FormData, current: number[]): number[] {
  let wanted: unknown = [];
  try {
    wanted = JSON.parse(formString(form, 'keep_extra') || '[]');
  } catch {
    wanted = [];
  }
  const list = Array.isArray(wanted) ? wanted : [];
  return current.filter((id) => list.includes(id));
}

async function cleanup(pool: Pool, ids: number[]) {
  for (const id of ids) await deleteImage(pool, id);
}

export const POST = admin(async (request, pool: Pool) => {
  const form = await request.formData();
  const f = parseForm(form);
  const mainFile = formFile(form, 'file');
  const extras = extraFiles(form);
  if (extras.length > MAX_EXTRA_IMAGES) throw new HttpError(400, `You can add up to ${MAX_EXTRA_IMAGES} extra screenshots.`);

  const created: number[] = [];
  try {
    const imageId = mainFile ? await storeImage(pool, mainFile) : null;
    if (imageId) created.push(imageId);
    const extraIds: number[] = [];
    for (const file of extras) {
      const id = await storeImage(pool, file);
      created.push(id);
      extraIds.push(id);
    }

    await pool.execute(
      `INSERT INTO projects
        (title, description, category, tags, image_id, image_position, role, client, details, features,
         code_url, live_url, status, visible, extra_image_ids, project_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        f.title, f.description, f.category, f.tags, imageId, f.position, f.role, f.client, f.details, f.features,
        f.codeUrl, f.liveUrl, f.status, f.visible, JSON.stringify(extraIds), f.date,
      ],
    );
  } catch (error) {
    await cleanup(pool, created);
    throw error;
  }

  refreshSite();
  return json({ ok: true });
});

export const PUT = admin(async (request, pool: Pool) => {
  const form = await request.formData();
  const id = toId(formString(form, 'id'));
  const f = parseForm(form);
  const mainFile = formFile(form, 'file');
  const extras = extraFiles(form);

  const [existing] = await pool.query<RowDataPacket[]>('SELECT image_id, extra_image_ids FROM projects WHERE id = ?', [id]);
  if (existing.length === 0) throw new HttpError(404, 'That project no longer exists.');

  const currentExtras = extraImageIds(existing[0]);
  const keep = keptIds(form, currentExtras);
  const removed = currentExtras.filter((x) => !keep.includes(x));
  if (keep.length + extras.length > MAX_EXTRA_IMAGES) throw new HttpError(400, `You can have up to ${MAX_EXTRA_IMAGES} extra screenshots.`);

  const created: number[] = [];
  try {
    const newMainId = mainFile ? await storeImage(pool, mainFile) : null;
    if (newMainId) created.push(newMainId);
    const newExtraIds: number[] = [];
    for (const file of extras) {
      const newId = await storeImage(pool, file);
      created.push(newId);
      newExtraIds.push(newId);
    }
    const allExtras = JSON.stringify([...keep, ...newExtraIds]);

    const common = [f.title, f.description, f.category, f.tags];
    const rest = [f.position, f.role, f.client, f.details, f.features, f.codeUrl, f.liveUrl, f.status, f.visible, allExtras, f.date, id];

    if (newMainId) {
      await pool.execute(
        `UPDATE projects SET title=?, description=?, category=?, tags=?, image_id=?, image_url=NULL,
           image_position=?, role=?, client=?, details=?, features=?, code_url=?, live_url=?, status=?, visible=?,
           extra_image_ids=?, project_date=? WHERE id=?`,
        [...common, newMainId, ...rest],
      );
      await deleteImage(pool, existing[0].image_id);
    } else {
      await pool.execute(
        `UPDATE projects SET title=?, description=?, category=?, tags=?,
           image_position=?, role=?, client=?, details=?, features=?, code_url=?, live_url=?, status=?, visible=?,
           extra_image_ids=?, project_date=? WHERE id=?`,
        [...common, ...rest],
      );
    }
    await cleanup(pool, removed);
  } catch (error) {
    await cleanup(pool, created);
    throw error;
  }

  refreshSite();
  return json({ ok: true });
});

/** Quick show/hide from the list. */
export const PATCH = admin(async (request, pool: Pool) => {
  const body = await readJson<{ id?: unknown; visible?: unknown }>(request);
  await pool.execute('UPDATE projects SET visible = ? WHERE id = ?', [body.visible ? 1 : 0, toId(body.id)]);
  refreshSite();
  return json({ ok: true });
});

export const DELETE = admin(async (request, pool: Pool) => {
  const { id } = await readJson<{ id?: unknown }>(request);
  const projectId = toId(id);

  const [rows] = await pool.query<RowDataPacket[]>('SELECT image_id, extra_image_ids FROM projects WHERE id = ?', [projectId]);
  await pool.execute('DELETE FROM projects WHERE id = ?', [projectId]);
  if (rows[0]) {
    await deleteImage(pool, rows[0].image_id);
    await cleanup(pool, extraImageIds(rows[0]));
  }

  refreshSite();
  return json({ ok: true });
});

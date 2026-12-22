import { revalidatePath } from 'next/cache';
import type { Pool } from 'mysql2/promise';
import { ensureSchema, getPool } from './db';
import { HttpError } from './errors';
import { hasSessionSecret, sameOrigin } from './auth';
import { currentAdmin, type AdminRow } from './admins';

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

/** Refreshes the public pages so changes show up immediately. */
export function refreshSite() {
  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath('/projects/[slug]', 'page');
}

/** Wraps an admin route: checks login, origin, database, and handles errors. */
export function admin(handler: (request: Request, pool: Pool, me: AdminRow) => Promise<Response>) {
  return async (request: Request): Promise<Response> => {
    try {
      if (!hasSessionSecret()) throw new HttpError(503, 'Admin login is not configured yet.');
      if (request.method !== 'GET' && !sameOrigin(request)) throw new HttpError(403, 'Blocked cross-site request.');

      const pool = getPool();
      if (!pool) throw new HttpError(503, 'The database is not configured yet.');
      await ensureSchema(pool);

      const me = await currentAdmin(request, pool);
      if (!me) throw new HttpError(401, 'Please sign in again.');

      return await handler(request, pool, me);
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, error.status);
      console.error('[admin api]', error);
      return json({ error: 'Could not reach the database. Check your DB_* settings.' }, 500);
    }
  };
}

export async function readJson<T = Record<string, unknown>>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new HttpError(400, 'Invalid request.');
  }
}

export function toId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Invalid id.');
  return id;
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function formString(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

export function formFile(form: FormData, key: string): File | null {
  const value = form.get(key);
  return value instanceof File && value.size > 0 ? value : null;
}

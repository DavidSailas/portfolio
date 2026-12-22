import type { RowDataPacket } from 'mysql2/promise';
import type { AdminPhoto, AdminProject, AdminTestimonial } from './types';

export function imageSrc(imageId: number | null, fallbackUrl: string | null): string | null {
  return imageId ? `/api/image?id=${imageId}` : fallbackUrl;
}

function parseList(raw: unknown): string[] {
  if (typeof raw !== 'string' || !raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((t): t is string => typeof t === 'string') : [];
  } catch {
    return [];
  }
}

export function mapPhoto(row: RowDataPacket): AdminPhoto {
  return {
    id: row.id,
    src: imageSrc(row.image_id, row.image_url) ?? '',
    caption: row.caption,
    alt: row.alt,
    sortOrder: row.sort_order,
  };
}

function parseIds(raw: unknown): number[] {
  if (typeof raw !== 'string' || !raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((n): n is number => Number.isInteger(n) && n > 0) : [];
  } catch {
    return [];
  }
}

/** Ids of the extra screenshots saved for a project row. */
export function extraImageIds(row: RowDataPacket): number[] {
  return parseIds(row.extra_image_ids);
}

const STATUSES = ['live', 'completed', 'in_progress', 'archived'] as const;

export function mapProject(row: RowDataPacket): AdminProject {
  const status = STATUSES.find((s) => s === row.status) ?? (row.live_url ? 'live' : 'completed');
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    tags: parseList(row.tags),
    image: imageSrc(row.image_id, row.image_url),
    imagePosition: row.image_position === 'center' || row.image_position === 'bottom' ? row.image_position : 'top',
    role: row.role,
    codeUrl: row.code_url,
    liveUrl: row.live_url,
    date: String(row.project_date).slice(0, 10),
    status,
    visible: row.visible === undefined || row.visible === null ? true : Boolean(Number(row.visible)),
    client: row.client ?? null,
    details: row.details ?? null,
    features: parseList(row.features),
    gallery: parseIds(row.extra_image_ids).map((id) => ({ id, src: `/api/image?id=${id}` })),
  };
}

export function mapTestimonial(row: RowDataPacket): AdminTestimonial {
  return { id: row.id, quote: row.quote, name: row.name, title: row.title, sortOrder: row.sort_order };
}

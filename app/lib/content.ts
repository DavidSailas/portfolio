import type { RowDataPacket } from 'mysql2/promise';
import { finalizeProjects, projects as staticProjects, type PublicProject } from '../data/projects';
import { gallery as staticGallery, type GalleryPhoto } from '../data/gallery';
import { testimonials as staticTestimonials, type Testimonial } from '../data/testimonials';
import { getPool } from './db';
import { mapPhoto, mapProject, mapTestimonial } from './mappers';

/**
 * Loads portfolio content from MySQL on the server. If the database is not
 * configured, unreachable, or still empty, the built-in data files are used
 * instead, so the site never breaks.
 */
async function rows(sql: string): Promise<RowDataPacket[] | null> {
  const pool = getPool();
  if (!pool) return null;
  try {
    const [result] = await pool.query<RowDataPacket[]>(sql);
    return result;
  } catch {
    return null;
  }
}

/** Projects shown on the public site (hidden ones are left out), newest first. */
export async function getProjects(): Promise<PublicProject[]> {
  const result = await rows('SELECT * FROM projects ORDER BY project_date DESC, id DESC');
  if (!result || result.length === 0) return finalizeProjects(staticProjects);

  const visible = result.map(mapProject).filter((p) => p.visible);
  return finalizeProjects(
    visible.map((p) => ({
      index: '',
      category: p.category,
      title: p.title,
      description: p.description,
      tags: p.tags,
      image: p.image ?? undefined,
      imagePosition: p.imagePosition,
      role: p.role ?? undefined,
      codeUrl: p.codeUrl ?? undefined,
      liveUrl: p.liveUrl ?? undefined,
      status: p.status,
      client: p.client ?? undefined,
      details: p.details ?? undefined,
      features: p.features.length ? p.features : undefined,
      gallery: p.gallery.length ? p.gallery.map((g) => g.src) : undefined,
      date: p.date,
    })),
  );
}

export async function getGallery(): Promise<GalleryPhoto[]> {
  const result = await rows('SELECT * FROM gallery_photos ORDER BY sort_order ASC, id ASC');
  if (!result || result.length === 0) return staticGallery;

  return result.map(mapPhoto).map((p) => ({ src: p.src, alt: p.alt || p.caption || 'Photo', caption: p.caption }));
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const result = await rows('SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC');
  if (!result || result.length === 0) return staticTestimonials;

  return result.map(mapTestimonial).map((t) => ({ quote: t.quote, name: t.name, title: t.title }));
}

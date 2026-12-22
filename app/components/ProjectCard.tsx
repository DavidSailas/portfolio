'use client';

import { useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Braces, Code2 } from 'lucide-react';
import type { PublicProject } from '../data/projects';
import StatusBadge from './StatusBadge';

function parseDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

function formatDate(dateStr: string): string {
  return parseDate(dateStr).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function hostOf(url?: string): string | null {
  if (!url) return null;
  try {
    return new URL(url).host;
  } catch {
    return null;
  }
}

function initials(title: string): string {
  return title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

const positionClass = { top: 'object-top', center: 'object-center', bottom: 'object-bottom' } as const;

interface ProjectCardProps extends PublicProject {
  /** Large horizontal layout, used for the newest project. */
  featured?: boolean;
}

export default function ProjectCard({
  slug,
  category,
  title,
  description,
  tags,
  image,
  imagePosition = 'top',
  role,
  codeUrl,
  liveUrl,
  status,
  date,
  featured = false,
}: ProjectCardProps) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(image) && !imgError;
  const host = hostOf(liveUrl);

  // The soft light that follows the cursor across the card.
  const trackPointer = (e: MouseEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - box.top}px`);
  };

  return (
    <article
      onMouseMove={trackPointer}
      className={`group relative h-full overflow-hidden rounded-2xl border border-line bg-panel/60 transition-[transform,border-color,box-shadow] duration-300 focus-within:border-accent/50 hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_24px_50px_-28px_rgba(79,157,255,0.45)] ${
        featured ? 'md:grid md:grid-cols-[1.3fr_1fr]' : 'flex flex-col'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: 'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(79,157,255,0.12), transparent 60%)' }}
      />

      {/* Screenshot in a browser frame */}
      <div className={`relative ${featured ? 'p-4 md:p-5' : 'p-3 pb-0'}`}>
        <div className="overflow-hidden rounded-xl border border-line bg-ink">
          <div className="flex h-7 items-center gap-1.5 border-b border-line bg-white/[0.03] px-3">
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="ml-3 truncate text-[11px] text-faint">{host ?? title}</span>
          </div>

          <div className="relative aspect-[16/10] overflow-hidden">
            {showImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={`${title} screenshot`}
                loading="lazy"
                onError={() => setImgError(true)}
                className={`h-full w-full object-cover ${positionClass[imagePosition]} transition-transform duration-700 ease-out group-hover:scale-[1.04]`}
              />
            ) : (
              <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-panel via-ink to-panel">
                <div
                  className="absolute inset-0 opacity-40"
                  style={{
                    backgroundImage:
                      'linear-gradient(135deg, rgba(79,157,255,0.08) 25%, transparent 25%, transparent 50%, rgba(79,157,255,0.08) 50%, rgba(79,157,255,0.08) 75%, transparent 75%, transparent)',
                    backgroundSize: '24px 24px',
                  }}
                />
                <span className="relative font-display text-5xl font-semibold tracking-tight text-off/15">{initials(title)}</span>
                <Braces size={18} className="relative mt-2 text-accent/40" strokeWidth={1.5} />
              </div>
            )}
          </div>
        </div>

        <StatusBadge
          status={status}
          className={`absolute z-10 bg-ink/85! backdrop-blur-sm ${featured ? 'right-8 top-12 md:right-9' : 'right-6 top-12'}`}
        />
      </div>

      {/* Details */}
      <div className={`flex flex-1 flex-col ${featured ? 'p-6 md:justify-center md:p-10' : 'p-6 pt-5'}`}>
        <div className="mb-3 flex items-center justify-between gap-3 text-xs">
          <span className="font-medium text-accent-2">{featured ? `Featured · ${category}` : category}</span>
          <span className="tabular-nums text-faint">{formatDate(date)}</span>
        </div>

        <h3 className={`font-display font-semibold tracking-tight text-off ${featured ? 'text-2xl md:text-3xl' : 'text-xl'}`}>
          {/* The whole card is clickable through this link */}
          <Link href={`/projects/${slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {title}
          </Link>
        </h3>
        {role && <p className="mt-1 text-sm text-muted">{role}</p>}

        <p className={`mt-3 flex-1 leading-relaxed text-muted ${featured ? 'text-base md:flex-none' : 'text-[15px]'}`}>{description}</p>

        {tags.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li key={tag} className="rounded-md border border-line bg-white/[0.03] px-2 py-1 text-xs text-muted">
                {tag}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-off transition-colors group-hover:text-accent-2">
            View details
            <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
          </span>

          {(liveUrl || codeUrl) && (
            <div className="relative z-10 flex items-center gap-2">
              {liveUrl && (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open the live site of ${title}`}
                  title="Live site"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium text-muted transition-colors hover:border-white/25 hover:text-off"
                >
                  Live <ArrowUpRight size={14} />
                </a>
              )}
              {codeUrl && (
                <a
                  href={codeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open the source code of ${title}`}
                  title="Source code"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-white/25 hover:text-off"
                >
                  <Code2 size={15} />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

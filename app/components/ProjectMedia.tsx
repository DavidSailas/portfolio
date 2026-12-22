'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface ProjectMediaProps {
  title: string;
  images: string[];
  /** Shown in the fake browser bar, e.g. the live site's address. */
  host?: string | null;
  position?: 'top' | 'center' | 'bottom';
}

const positionClass = { top: 'object-top', center: 'object-center', bottom: 'object-bottom' } as const;
const ease = [0.22, 1, 0.36, 1] as const;

function initials(title: string): string {
  return title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

/** Large screenshot in a browser frame, with thumbnails and a full-screen viewer. */
export default function ProjectMedia({ title, images, host, position = 'top' }: ProjectMediaProps) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const count = images.length;
  const current = images[active];

  const go = (dir: 1 | -1) => setActive((i) => (i + dir + count) % count);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(false);
      if (e.key === 'ArrowRight') setActive((i) => (i + 1) % count);
      if (e.key === 'ArrowLeft') setActive((i) => (i - 1 + count) % count);
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [zoom, count]);

  return (
    <MotionConfig reducedMotion="user">
      <div>
        <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_40px_90px_-50px_rgba(79,157,255,0.5)]">
          <div className="flex h-9 items-center gap-2 border-b border-line bg-white/[0.03] px-4">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="ml-3 truncate text-xs text-faint">{host ?? title}</span>
          </div>

          <div className="relative aspect-[16/10] overflow-hidden bg-ink">
            {current ? (
              <button
                type="button"
                onClick={() => setZoom(true)}
                aria-label="View screenshot full size"
                className="absolute inset-0 cursor-zoom-in"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.img
                    key={current}
                    src={current}
                    alt={`${title} screenshot ${active + 1} of ${count}`}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease }}
                    className={`h-full w-full object-cover ${active === 0 ? positionClass[position] : 'object-top'}`}
                  />
                </AnimatePresence>
              </button>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-panel via-ink to-panel">
                <span className="font-display text-7xl font-semibold tracking-tight text-off/15">{initials(title)}</span>
              </div>
            )}
          </div>
        </div>

        {count > 1 && (
          <ul className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-6">
            {images.map((src, i) => (
              <li key={src}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show screenshot ${i + 1}`}
                  aria-current={i === active ? 'true' : undefined}
                  className={`block aspect-[16/10] w-full overflow-hidden rounded-lg border transition-all ${
                    i === active ? 'border-accent ring-2 ring-accent/30' : 'border-line opacity-70 hover:opacity-100'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <AnimatePresence>
          {zoom && current && (
            <motion.div
              key="zoom"
              role="dialog"
              aria-modal="true"
              aria-label={`${title} screenshot viewer`}
              className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/95 p-4 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setZoom(false)}
            >
              <button
                type="button"
                onClick={() => setZoom(false)}
                aria-label="Close viewer"
                className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-line bg-ink/60 text-off transition-colors hover:border-accent/60"
              >
                <X size={18} />
              </button>

              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      go(-1);
                    }}
                    aria-label="Previous screenshot"
                    className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-ink/60 text-off transition-colors hover:border-accent/60 md:left-6"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      go(1);
                    }}
                    aria-label="Next screenshot"
                    className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-ink/60 text-off transition-colors hover:border-accent/60 md:right-6"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current}
                alt={`${title} screenshot ${active + 1} of ${count}`}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[88vh] max-w-full rounded-xl border border-line object-contain"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

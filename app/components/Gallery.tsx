'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';
import type { GalleryPhoto } from '../data/gallery';

export default function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const isOpen = openIndex !== null;
  const count = photos.length;

  const open = (i: number) => {
    triggerRef.current = document.activeElement as HTMLElement | null;
    setOpenIndex(i);
  };
  const close = () => setOpenIndex(null);
  const step = (dir: 1 | -1) => setOpenIndex((i) => (i === null ? null : (i + dir + count) % count));

  // Keyboard controls, scroll lock, and focus handling while the viewer is open.
  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenIndex(null);
      if (e.key === 'ArrowRight') setOpenIndex((i) => (i === null ? null : (i + 1) % count));
      if (e.key === 'ArrowLeft') setOpenIndex((i) => (i === null ? null : (i - 1 + count) % count));
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus();
    };
  }, [isOpen, count]);

  if (count === 0) return null;

  const single = count === 1;
  const current = openIndex !== null ? photos[openIndex] : null;

  return (
    <section id="gallery" className="py-24 md:py-32 border-t border-line scroll-mt-20">
      <SectionHeading
        eyebrow="Gallery"
        title="Beyond the code"
        description="A few moments from my journey so far."
      />

      <div
        className={
          single
            ? 'max-w-xs'
            : 'grid grid-cols-2 md:grid-cols-3 gap-4 auto-rows-[180px] md:auto-rows-[240px]'
        }
      >
        {photos.map((photo, i) => (
          <Reveal
            key={photo.src}
            delay={(i % 3) * 0.08}
            className={!single && i === 0 ? 'col-span-2 row-span-2' : single ? '' : 'h-full'}
          >
            <button
              type="button"
              onClick={() => open(i)}
              aria-label={`Open photo: ${photo.caption}`}
              className={`group relative block w-full overflow-hidden rounded-2xl border border-line bg-panel hover:border-accent/50 transition-colors ${
                single ? 'aspect-[4/5]' : 'h-full'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute inset-x-0 bottom-0 p-4 pt-10 text-left font-mono text-[11px] uppercase tracking-wide text-off bg-gradient-to-t from-ink/90 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                {photo.caption}
              </span>
            </button>
          </Reveal>
        ))}
      </div>

      <AnimatePresence>
        {current && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Photo viewer"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/90 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={close}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close photo viewer"
              className="absolute top-4 right-4 w-11 h-11 rounded-full border border-line bg-ink/60 text-off flex items-center justify-center hover:border-accent/60 transition-colors"
            >
              <X size={18} />
            </button>

            {!single && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(-1);
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full border border-line bg-ink/60 text-off flex items-center justify-center hover:border-accent/60 transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(1);
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full border border-line bg-ink/60 text-off flex items-center justify-center hover:border-accent/60 transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}

            <motion.figure
              key={current.src}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl max-h-full flex flex-col items-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={current.src} alt={current.alt} className="max-h-[78vh] w-auto rounded-xl object-contain" />
              <figcaption className="mt-4 font-mono text-xs uppercase tracking-widest text-muted text-center">
                {current.caption}
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

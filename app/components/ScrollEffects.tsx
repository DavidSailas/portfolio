'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { usePathname } from 'next/navigation';

/** Thin reading-progress bar at the top of the page + a "back to top" button. */
export default function ScrollEffects() {
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const [showTop, setShowTop] = useState(false);
  const pathname = usePathname();

  useMotionValueEvent(scrollY, 'change', (v) => setShowTop(v > 700));

  // The admin has its own layout: no reading bar or back-to-top button there.
  if (pathname?.startsWith('/admin')) return null;

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed top-0 inset-x-0 h-[2px] origin-left bg-gradient-to-r from-accent to-accent-2 z-[60]"
      />

      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full border border-line bg-ink/80 backdrop-blur-md text-off flex items-center justify-center hover:border-accent/60 hover:text-accent-2 transition-colors"
          >
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}

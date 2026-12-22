'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Menu as MenuIcon, X } from 'lucide-react';

const links = [
  { href: '/#about', label: 'About' },
  { href: '/#projects', label: 'Projects' },
  { href: '/#experience', label: 'Experience' },
  { href: '/#stack', label: 'Stack' },
  { href: '/#education', label: 'Education' },
  { href: '/#certificates', label: 'Certificates' },
  { href: '/#contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('');

  // Highlight the nav link for the section currently in view (home page only).
  useEffect(() => {
    const ids = links.map((l) => l.href.replace('/#', ''));
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout>;

    const onScroll = () => {
      setScrolled(window.scrollY > 40);

      document.documentElement.classList.add('is-scrolling');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        document.documentElement.classList.remove('is-scrolling');
      }, 900);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(hideTimer);
    };
  }, []);

  // Close the mobile menu on route/hash navigation, and lock body scroll while open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <motion.nav
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || menuOpen ? 'bg-ink/85 backdrop-blur-md border-b border-line py-4' : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 pb-3 lg:pb-0 grid grid-cols-[auto_1fr_auto] items-center gap-6">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setMenuOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-lg font-semibold tracking-tight text-off whitespace-nowrap"
        >
          David<span className="text-accent">.</span>Villondo
        </a>

        <div className="hidden lg:flex items-center justify-center gap-x-7 gap-y-2 flex-wrap text-sm font-medium text-muted">
          {links.map((l) => {
            const isActive = active === l.href.replace('/#', '');
            return (
              <a
                key={l.href}
                href={l.href}
                aria-current={isActive ? 'true' : undefined}
                className={`relative whitespace-nowrap pb-1 transition-colors ${isActive ? 'text-off' : 'hover:text-off'}`}
              >
                {l.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-accent"
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  />
                )}
              </a>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-3">
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:inline-flex items-center gap-2 px-4 py-2 rounded-full border border-line text-sm font-medium text-off hover:border-accent/60 hover:bg-white/5 transition-colors whitespace-nowrap"
          >
            <FileText size={13} strokeWidth={1.75} />
            Résumé
          </a>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-line bg-ink/40 backdrop-blur-sm text-off hover:border-accent/60 active:scale-95 transition-all"
          >
            {menuOpen ? <X size={18} /> : <MenuIcon size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      <div
        className={`lg:hidden overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
          menuOpen ? 'max-h-[34rem] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-6 pt-4 pb-6 border-t border-line flex flex-col gap-1 text-base font-medium">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className={`py-3 border-b border-line/60 transition-colors ${
                active === l.href.replace('/#', '') ? 'text-off' : 'text-muted hover:text-off'
              }`}
            >
              {l.label}
            </a>
          ))}
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 py-4 text-off"
          >
            <FileText size={14} strokeWidth={1.75} />
            Résumé
          </a>
        </div>
      </div>
    </motion.nav>
  );
}

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Briefcase, Check, ExternalLink, Images, Info, LogOut, Quote, User, X } from 'lucide-react';
import type { SessionInfo } from '../lib/types';
import { api, jsonRequest, type Notify } from './helpers';
import { ConfirmProvider } from './Confirm';
import { LoginScreen, SetupScreen } from './Login';
import { Skeleton } from './ui';
import ProjectsManager from './ProjectsManager';
import GalleryManager from './GalleryManager';
import TestimonialsManager from './TestimonialsManager';
import AccountManager from './AccountManager';

const NAV = [
  { id: 'projects', label: 'Projects', icon: Briefcase },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'testimonials', label: 'Testimonials', icon: Quote },
  { id: 'account', label: 'Account', icon: User },
] as const;

type TabId = (typeof NAV)[number]['id'];

interface ToastState {
  message: string;
  kind: 'success' | 'error';
}

export default function AdminApp() {
  // null = still checking
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [tab, setTab] = useState<TabId>('projects');
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissToast = useCallback(() => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(null);
  }, []);

  const notify = useCallback<Notify>((message, kind = 'success') => {
    setToast({ message, kind });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  }, []);

  useEffect(() => {
    let cancelled = false;
    api<SessionInfo>('/api/admin/session')
      .then((info) => {
        if (!cancelled) setSession(info);
      })
      .catch(() => {
        if (!cancelled) setSession({ configured: false, authenticated: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const signOut = async () => {
    try {
      await api('/api/admin/logout', jsonRequest('POST', {}));
    } finally {
      dismissToast();
      setSession({ configured: true, authenticated: false });
    }
  };

  let screen;
  if (session === null) {
    screen = (
      <main id="main" className="flex min-h-screen items-center justify-center bg-ink">
        <div className="w-64 space-y-3" role="status" aria-label="Loading">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </main>
    );
  } else if (!session.configured) {
    screen = <SetupScreen />;
  } else if (!session.authenticated) {
    screen = (
      <LoginScreen
        notice={
          session.databaseError
            ? 'Cannot connect to the database. Check the DB_* lines in .env.local, make sure MySQL is running, then restart.'
            : session.needsAdmin
              ? 'No admin account exists yet. Add ADMIN_EMAIL and ADMIN_PASSWORD_HASH to .env.local and restart: the first account is created automatically.'
              : undefined
        }
        onSuccess={(email) => setSession({ configured: true, authenticated: true, email })}
      />
    );
  } else {
    const current = NAV.find((n) => n.id === tab) ?? NAV[0];

    screen = (
      <div className="min-h-screen bg-ink text-off">
        {/* Sidebar (desktop) */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-panel/90 lg:flex">
          <div className="flex items-center gap-3 px-5 py-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 font-display text-sm font-semibold text-accent-2">
              DV
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold">Portfolio admin</p>
              <p className="truncate text-xs text-faint">David Villondo</p>
            </div>
          </div>

          <nav aria-label="Admin sections" className="flex-1 space-y-1 px-3 py-2">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = item.id === tab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active ? 'bg-white/[0.08] text-off' : 'text-muted hover:bg-white/[0.05] hover:text-off'
                  }`}
                >
                  <Icon size={16} className={active ? 'text-accent' : ''} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="space-y-1 border-t border-line p-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-white/[0.05] hover:text-off"
            >
              <ExternalLink size={16} /> View site
            </a>
            <div className="flex items-center justify-between gap-2 rounded-lg px-3 py-2">
              <span className="truncate text-xs text-muted" title={session.email}>
                {session.email}
              </span>
              <button
                type="button"
                onClick={signOut}
                aria-label="Sign out"
                title="Sign out"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-white/[0.07] hover:text-off"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </aside>

        {/* Top bar (mobile) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-ink/90 px-4 backdrop-blur lg:hidden">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 font-display text-xs font-semibold text-accent-2">
              DV
            </span>
            <span className="text-sm font-semibold">{current.label}</span>
          </div>
          <div className="flex items-center gap-1">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View site"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-white/[0.07] hover:text-off"
            >
              <ExternalLink size={17} />
            </a>
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-white/[0.07] hover:text-off"
            >
              <LogOut size={17} />
            </button>
          </div>
        </header>

        {/* Content */}
        <main id="main" className="lg:pl-64">
          <div className="mx-auto max-w-5xl px-5 py-8 pb-28 lg:px-10 lg:py-12 lg:pb-12">
            {tab === 'projects' && <ProjectsManager notify={notify} />}
            {tab === 'gallery' && <GalleryManager notify={notify} />}
            {tab === 'testimonials' && <TestimonialsManager notify={notify} />}
            {tab === 'account' && <AccountManager notify={notify} />}
          </div>
        </main>

        {/* Bottom navigation (mobile) */}
        <nav
          aria-label="Admin sections"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-panel/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        >
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = item.id === tab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                  active ? 'text-accent-2' : 'text-muted'
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <ConfirmProvider>
        {screen}

        <div className="pointer-events-none fixed bottom-20 left-4 right-4 z-[90] flex justify-center lg:bottom-6 lg:left-auto lg:right-6 lg:w-96 lg:justify-end">
          {toast && (
            <div
              role={toast.kind === 'error' ? 'alert' : 'status'}
              className={`pointer-events-auto flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-xl backdrop-blur-md ${
                toast.kind === 'success'
                  ? 'border-emerald-400/25 bg-emerald-950/80 text-emerald-100'
                  : 'border-red-400/30 bg-red-950/80 text-red-100'
              }`}
            >
              {toast.kind === 'success' ? (
                <Check size={16} className="mt-0.5 shrink-0 text-emerald-300" />
              ) : (
                <Info size={16} className="mt-0.5 shrink-0 text-red-300" />
              )}
              <p className="flex-1 leading-relaxed">{toast.message}</p>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss message"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>
      </ConfirmProvider>
    </MotionConfig>
  );
}

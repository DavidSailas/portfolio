'use client';

import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Eye, EyeOff, Info } from 'lucide-react';
import { api, errorMessage, jsonRequest } from './helpers';
import { Button, Field, inputClass } from './ui';

/** Fine film grain over the artwork: adds texture and hides the softness of an enlarged image. */
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.55'/></svg>\")";

function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-accent/30 bg-accent/10 font-display text-[13px] font-semibold text-accent-2">
        DV
      </span>
      <span className="text-[15px] font-semibold tracking-tight">David Villondo</span>
    </div>
  );
}

const sceneMask = 'linear-gradient(to bottom, #000 50%, transparent 100%)';

export function LoginScreen({ notice, onSuccess }: { notice?: string; onSuccess: (email: string) => void }) {
  const errorId = useId();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const result = await api<{ email: string }>('/api/admin/login', jsonRequest('POST', { email, password }));
      onSuccess(result.email);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const checkCaps = (e: KeyboardEvent<HTMLInputElement>) => setCapsLock(e.getModifierState('CapsLock'));

  return (
    <div className="grid min-h-screen bg-ink text-off lg:grid-cols-[1.15fr_1fr]">
      {/* Artwork */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line p-12 lg:flex" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/bg.webp"
          alt=""
          className="absolute inset-x-0 top-0 h-[78%] w-full object-cover"
          style={{ objectPosition: '50% 35%', maskImage: sceneMask, WebkitMaskImage: sceneMask }}
        />
        <div className="absolute inset-0 opacity-[0.14] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
        <div className="absolute inset-0 bg-[radial-gradient(70%_50%_at_30%_100%,rgba(79,157,255,0.10),transparent_70%)]" />

        <div className="relative">
          <BrandMark />
        </div>

        <div className="relative max-w-md">
          <p className="font-display text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
            Update your portfolio without touching code.
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Add projects, photos and testimonials. Your site changes as soon as you save.
          </p>
        </div>
      </aside>

      {/* Form */}
      <main id="main" className="relative flex flex-col">
        {/* Small-screen header with a slice of the artwork */}
        <div className="relative h-36 overflow-hidden lg:hidden" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/bg.webp"
            alt=""
            className="h-full w-full object-cover"
            style={{ objectPosition: '50% 38%', maskImage: sceneMask, WebkitMaskImage: sceneMask }}
          />
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-12">
          <div className="w-full max-w-[22rem]">
            <div className="mb-10 lg:hidden">
              <BrandMark />
            </div>

            <h1 className="font-display text-3xl font-semibold tracking-tight">Sign in</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">Manage your projects, gallery and testimonials.</p>

            {notice && (
              <div className="mt-6 flex gap-3 rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm leading-relaxed text-amber-200">
                <Info size={16} className="mt-0.5 shrink-0" />
                <p>{notice}</p>
              </div>
            )}

            <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
              <Field label="Email">
                <input
                  type="email"
                  autoFocus
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? errorId : undefined}
                  className={`${inputClass} h-11`}
                />
              </Field>

              <Field label="Password">
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyUp={checkCaps}
                    onKeyDown={checkCaps}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    className={`${inputClass} h-11 pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted transition-colors hover:text-off"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {capsLock && <span className="mt-1.5 block text-xs text-amber-300">Caps Lock is on.</span>}
              </Field>

              {error && (
                <p
                  id={errorId}
                  role="alert"
                  className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm leading-relaxed text-red-200"
                >
                  {error}
                </p>
              )}

              <Button type="submit" variant="primary" loading={busy} className="h-11! w-full text-[15px] font-semibold">
                {busy ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>

            <div className="mt-8 border-t border-line pt-5">
              <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-off">
                <ArrowLeft size={14} /> Back to portfolio
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

const ENV_EXAMPLE = `DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=portfolio
SESSION_SECRET=
ADMIN_EMAIL=
ADMIN_PASSWORD_HASH=`;

/** Shown when the database settings are missing. */
export function SetupScreen() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ENV_EXAMPLE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the text is still selectable */
    }
  };

  return (
    <main id="main" className="flex min-h-screen items-center justify-center bg-ink px-6 py-12 text-off">
      <div className="w-full max-w-xl">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Connect your database</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          The admin needs a MySQL database and a session secret before you can sign in. This takes about five minutes.
        </p>

        <ol className="mt-8 space-y-5 text-sm leading-relaxed text-muted">
          <li className="flex gap-4">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-xs text-off">1</span>
            <span>Create an empty database named <span className="text-off">portfolio</span> in AdminerEvo.</span>
          </li>
          <li className="flex gap-4">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-xs text-off">2</span>
            <span>
              In the terminal, run <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-accent-2">node scripts/hash-password.mjs &quot;your password&quot;</code>.
              It prints your password hash and a session secret.
            </span>
          </li>
          <li className="flex gap-4">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-xs text-off">3</span>
            <span>Fill in these lines in <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-accent-2">.env.local</code>, then restart the site.</span>
          </li>
        </ol>

        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-panel">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <span className="text-xs text-muted">.env.local</span>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted transition-colors hover:bg-white/[0.07] hover:text-off"
            >
              {copied && <Check size={13} className="text-emerald-300" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="overflow-x-auto px-4 py-4 font-mono text-xs leading-relaxed text-off/90">{ENV_EXAMPLE}</pre>
        </div>

        <p className="mt-6 text-xs text-faint">The full guide is in ADMIN-SETUP.md.</p>
      </div>
    </main>
  );
}

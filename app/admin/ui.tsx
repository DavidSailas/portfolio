import type { ButtonHTMLAttributes, ReactNode } from 'react';

/* ---------- Form controls ---------- */

export const inputClass =
  'block w-full rounded-lg border border-line bg-white/[0.03] px-3.5 py-2.5 text-sm text-off placeholder:text-faint transition-colors hover:border-white/20 focus:border-accent/70 focus:bg-white/[0.05] focus:outline-none focus:ring-2 focus:ring-accent/20 aria-[invalid=true]:border-red-400/60';

export function Field({
  label,
  hint,
  error,
  optional,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px] font-medium text-off/90">
        {label}
        {optional && <span className="text-xs font-normal text-faint">Optional</span>}
      </span>
      {children}
      {error ? (
        <span role="alert" className="mt-1.5 block text-xs text-red-300">
          {error}
        </span>
      ) : (
        hint && <span className="mt-1.5 block text-xs leading-relaxed text-faint">{hint}</span>
      )}
    </label>
  );
}

/* ---------- Buttons ---------- */

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'sm' | 'icon';

const buttonBase =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50';

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-ink hover:bg-accent-2',
  secondary: 'border border-line bg-white/[0.04] text-off hover:bg-white/[0.09]',
  ghost: 'text-muted hover:bg-white/[0.07] hover:text-off',
  danger: 'border border-red-400/30 text-red-300 hover:bg-red-400/10',
};

const buttonSizes: Record<ButtonSize, string> = {
  md: 'h-10 px-4',
  sm: 'h-8 px-3 text-[13px]',
  icon: 'h-8 w-8',
};

/** Class names for anything that should look like a button (links, labels). */
export function buttonClass(variant: ButtonVariant = 'secondary', size: ButtonSize = 'md', extra = ''): string {
  return `${buttonBase} ${buttonVariants[variant]} ${buttonSizes[size]} ${extra}`.trim();
}

export function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`${className} inline-block animate-spin rounded-full border-2 border-current border-t-transparent`}
    />
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} disabled={disabled || loading} className={buttonClass(variant, size, className)} {...rest}>
      {loading && <Spinner />}
      {children}
    </button>
  );
}

/* ---------- Layout pieces ---------- */

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-off md:text-3xl">{title}</h1>
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">{description}</p>
      </div>
      {action}
    </header>
  );
}

export function SectionCard({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line bg-panel/70">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4 md:px-6">
        <div>
          <h2 className="text-base font-semibold text-off">{title}</h2>
          {description && <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted">{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-5 md:p-6">{children}</div>
    </section>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-line px-6 py-14 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white/[0.03] text-muted">
        {icon}
      </div>
      <h3 className="mt-4 text-base font-medium text-off">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'accent' | 'success' }) {
  const tones = {
    neutral: 'border-line bg-white/[0.04] text-muted',
    accent: 'border-accent/30 bg-accent/10 text-accent-2',
    success: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-md bg-white/[0.06] ${className}`} />;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-6">
      <div>
        <p className="text-[13px] font-medium text-off/90">{label}</p>
        {description && <p className="mt-1 text-xs leading-relaxed text-faint">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
          checked ? 'border-accent bg-accent' : 'border-line bg-white/10'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-off shadow transition-all duration-200 ${
            checked ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}

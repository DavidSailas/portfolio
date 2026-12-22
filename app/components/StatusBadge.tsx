import { statusLabels, type ProjectStatus } from '../data/projects';

const styles: Record<ProjectStatus, { wrap: string; dot: string }> = {
  live: { wrap: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300', dot: 'bg-emerald-400' },
  completed: { wrap: 'border-accent/30 bg-accent/10 text-accent-2', dot: 'bg-accent' },
  in_progress: { wrap: 'border-amber-400/30 bg-amber-400/10 text-amber-300', dot: 'bg-amber-400' },
  archived: { wrap: 'border-line bg-white/[0.04] text-muted', dot: 'bg-faint' },
};

export default function StatusBadge({ status, className = '' }: { status: ProjectStatus; className?: string }) {
  const style = styles[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${style.wrap} ${className}`}>
      <span className="relative flex h-1.5 w-1.5">
        {status === 'live' && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${style.dot}`} />}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${style.dot}`} />
      </span>
      {statusLabels[status]}
    </span>
  );
}

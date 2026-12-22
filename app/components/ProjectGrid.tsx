'use client';

import { useId, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'framer-motion';
import ProjectCard from './ProjectCard';
import { statusLabels, type ProjectStatus, type PublicProject } from '../data/projects';

interface ProjectGridProps {
  projects: PublicProject[];
  /** If provided, only show this many projects. Omit to show all. */
  limit?: number;
  /** Show category filters above the grid. */
  showFilters?: boolean;
  /** Put live projects before the others (used on the home page). */
  prioritizeLive?: boolean;
}

const ease = [0.22, 1, 0.36, 1] as const;

const statusRank: Record<ProjectStatus, number> = { live: 0, completed: 1, in_progress: 2, archived: 3 };

export default function ProjectGrid({ projects, limit, showFilters = false, prioritizeLive = false }: ProjectGridProps) {
  const groupId = useId();
  const [active, setActive] = useState('All');
  const [activeStatus, setActiveStatus] = useState<'all' | ProjectStatus>('all');

  // Newest work first (by each project's `date`). On the home page, live projects come first.
  const sorted = useMemo(
    () =>
      [...projects].sort((a, b) => {
        if (prioritizeLive && statusRank[a.status] !== statusRank[b.status]) return statusRank[a.status] - statusRank[b.status];
        return a.date < b.date ? 1 : -1;
      }),
    [projects, prioritizeLive],
  );

  const categories = useMemo(() => ['All', ...Array.from(new Set(sorted.map((p) => p.category)))], [sorted]);

  const countFor = (category: string) =>
    category === 'All' ? sorted.length : sorted.filter((p) => p.category === category).length;

  // Only offer status filters when there is more than one status to choose from.
  const statuses = useMemo(() => Array.from(new Set(sorted.map((p) => p.status))), [sorted]);

  const filtered = sorted.filter(
    (p) => (active === 'All' || p.category === active) && (activeStatus === 'all' || p.status === activeStatus),
  );
  const visible = limit ? filtered.slice(0, limit) : filtered;

  // The newest project gets the large layout when we are showing the full list.
  const hasFeatured = active === 'All' && activeStatus === 'all' && visible.length >= 4;

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={groupId}>
        {showFilters && (
          <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
            {categories.map((category) => {
              const selected = category === active;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActive(category)}
                  aria-pressed={selected}
                  className={`relative rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    selected ? 'border-transparent text-off' : 'border-line text-muted hover:border-white/25 hover:text-off'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="project-filter-pill"
                      className="absolute inset-0 rounded-full border border-accent/50 bg-accent/15"
                      transition={{ duration: 0.35, ease }}
                    />
                  )}
                  <span className="relative">
                    {category} <span className="text-faint">{countFor(category)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {showFilters && statuses.length > 1 && (
          <div className="-mt-4 mb-10 flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects by status">
            <span className="mr-1 text-sm text-faint">Status</span>
            {(['all', ...statuses] as const).map((status) => {
              const selected = status === activeStatus;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setActiveStatus(status)}
                  aria-pressed={selected}
                  className={`relative rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                    selected ? 'text-off' : 'text-muted hover:text-off'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="project-status-pill"
                      className="absolute inset-0 rounded-full bg-white/[0.08]"
                      transition={{ duration: 0.35, ease }}
                    />
                  )}
                  <span className="relative">{status === 'all' ? 'Any' : statusLabels[status]}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((project, i) => {
              const featured = hasFeatured && i === 0;
              return (
                <motion.div
                  key={`${project.index}-${project.title}`}
                  layout
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  viewport={{ once: true, margin: '0px 0px -80px 0px' }}
                  transition={{ duration: 0.5, delay: (i % 3) * 0.08, ease, layout: { duration: 0.45, ease } }}
                  className={featured ? 'md:col-span-2 lg:col-span-3' : ''}
                >
                  <ProjectCard {...project} featured={featured} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {visible.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line px-6 py-14 text-center text-sm text-muted">
            No projects match these filters.
          </p>
        )}
      </LayoutGroup>
    </MotionConfig>
  );
}

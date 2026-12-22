import type { ReactNode } from 'react';
import Reveal from './Reveal';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  /** Optional element on the right (a link or button). */
  action?: ReactNode;
  /** Use "h1" on pages where this is the main title. */
  as?: 'h1' | 'h2';
}

/** One heading style for every section, so the whole page reads as one system. */
export default function SectionHeading({ eyebrow, title, description, action, as: Title = 'h2' }: SectionHeadingProps) {
  return (
    <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 md:mb-14">
      <div className="max-w-2xl">
        <p className="flex items-center gap-3 text-sm font-medium text-accent">
          <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
          {eyebrow}
        </p>
        <Title className="mt-3 font-display text-3xl font-semibold tracking-tight text-off md:text-[2.5rem] md:leading-[1.1]">
          {title}
        </Title>
        {description && <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">{description}</p>}
      </div>
      {action}
    </Reveal>
  );
}

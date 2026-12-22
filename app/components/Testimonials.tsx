import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

import type { Testimonial } from '../data/testimonials';

export default function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null;

  return (
    <section id="testimonials" className="py-24 md:py-32 border-t border-line scroll-mt-20">
      <SectionHeading
        eyebrow="Testimonials"
        title="What people say"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((t, i) => (
          <Reveal key={t.name} delay={i * 0.08} className="border border-line rounded-2xl p-6 bg-panel/40">
            <figure>
            <blockquote className="text-muted leading-relaxed">“{t.quote}”</blockquote>
            <figcaption className="mt-5 text-sm">
              <span className="text-off">{t.name}</span>
              <span className="text-faint"> — {t.title}</span>
            </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

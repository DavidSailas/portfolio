import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const experience: {
  year: string;
  role: string;
  org: string;
  type: string;
  highlights?: string[];
}[] = [
  {
    year: '2026 – Now',
    role: 'Developer & IT Support',
    org: 'JMS One IT',
    type: 'Employee',
    highlights: [
      'Built and deployed Laravel-based IT ticketing systems for JMS One IT and for Crest.',
      'Provide IT support alongside day-to-day development work.',
    ],
  },
  {
    year: '2026',
    role: 'Application Developer',
    org: 'JMS One IT',
    type: 'Intern',
    highlights: ['Completed 526 hours of on-the-job training (January – April 2026).'],
  },
  { year: '2026', role: 'Technical IT Support', org: 'CFAI', type: 'Intern' },
  { year: '2025', role: 'Full Stack Developer', org: "St. Cecilia's College", type: 'Student' },
  { year: '2024', role: 'Full Stack Developer', org: "St. Cecilia's College", type: 'Student' },
  { year: '2023', role: 'Developer', org: "St. Cecilia's College", type: 'Student' },
];

export default function Experience() {
  return (
    <section id="experience" className="py-24 md:py-32 border-t border-line scroll-mt-20">
      <SectionHeading
        eyebrow="Experience"
        title="Where I’ve worked"
        description="Employment, internships, and hands-on project work, most recent first."
      />

      <div>
        {experience.map((item, i) => (
          <Reveal
            key={i}
            delay={i * 0.06}
            className="group flex flex-col md:flex-row md:items-start gap-2 md:gap-10 py-6 border-b border-line last:border-b-0"
          >
            <span className="font-mono text-sm text-accent w-32 shrink-0">{item.year}</span>

            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-1">
                <h3 className="font-display text-lg md:text-xl text-off font-medium tracking-tight group-hover:text-accent-2 transition-colors">
                  {item.role}
                </h3>
                <p className="text-sm text-muted">
                  {item.org} <span className="text-faint">— {item.type}</span>
                </p>
              </div>
              {item.highlights && (
                <ul className="mt-3 space-y-1.5 text-sm text-muted leading-relaxed list-disc pl-5 marker:text-accent/60">
                  {item.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

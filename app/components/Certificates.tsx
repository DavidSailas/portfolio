import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const certificates: {
  id: string;
  title: string;
  issuer: string;
  status: 'verified' | 'pending';
  /** Optional link to the certificate image or PDF. Shows a "View" link when set. */
  url?: string;
}[] = [
  {
    id: 'INT-01',
    title: 'Application Developer Internship',
    issuer: 'JMS One IT',
    status: 'verified',
    url: '/COC-JMS.png',
  },
  {
    id: 'INT-02',
    title: 'Technical Support Internship',
    issuer: 'CFAI',
    status: 'verified',
  },
  {
    id: 'SEM-01',
    title: 'Cebu ICT Student Congress 2024',
    issuer: 'PSITE Central Visayas',
    status: 'pending',
  },
  {
    id: 'SEM-02',
    title: 'Basic Fiber Optic Installation Seminar',
    issuer: "St. Cecilia's College",
    status: 'pending',
  },
];

function StatusBadge({ status }: { status: 'verified' | 'pending' }) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-400/10 border border-emerald-400/25 rounded-full px-3 py-1 shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        Verified
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400/80 bg-amber-400/10 border border-amber-400/20 rounded-full px-3 py-1 shrink-0">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400/70" />
      Attended
    </span>
  );
}

export default function Certificates() {
  return (
    <section id="certificates" className="py-24 md:py-32 border-t border-line scroll-mt-20">
      <SectionHeading
        eyebrow="Certificates"
        title="Certifications &amp; training"
        description="Credentials from internships and industry seminars."
      />

      <div className="border border-line rounded-2xl overflow-hidden divide-y divide-line">
        {certificates.map((cert, i) => (
          <Reveal
            key={cert.id}
            delay={i * 0.06}
            className="flex flex-col md:flex-row md:items-center gap-3 md:gap-6 px-6 py-5 hover:bg-panel/40 transition-colors"
          >
            <span className="font-mono text-xs text-accent w-16 shrink-0">{cert.id}</span>

            <div className="flex-1">
              <h3 className="font-display text-off font-medium tracking-tight">{cert.title}</h3>
              <p className="text-sm text-muted mt-1">
                {cert.issuer}
              </p>
            </div>

            {cert.url && (
              <a
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-muted hover:text-accent transition-colors shrink-0"
              >
                View →
              </a>
            )}
            <StatusBadge status={cert.status} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

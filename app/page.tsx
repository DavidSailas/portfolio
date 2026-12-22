import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import Navbar from './components/Navbar';
import Highlights from './components/Highlights';
import ProjectGrid from './components/ProjectGrid';
import SectionHeading from './components/SectionHeading';
import TechStack from './components/TechStack';
import Experience from './components/Experience';
import Education from './components/Education';
import Certificates from './components/Certificates';
import Testimonials from './components/Testimonials';
import Gallery from './components/Gallery';
import Reveal from './components/Reveal';
import { getGallery, getProjects, getTestimonials } from './lib/content';

const EMAIL = 'davidvillondo@gmail.com';

const socials = [
  { label: 'GitHub', href: 'https://github.com/DavidSailas' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/david-villondo' },
];

const contactLinks = [
  { label: 'Email', value: EMAIL, href: `mailto:${EMAIL}`, external: false },
  { label: 'LinkedIn', value: 'linkedin.com/in/david-villondo', href: 'https://www.linkedin.com/in/david-villondo', external: true },
  { label: 'GitHub', value: 'github.com/DavidSailas', href: 'https://github.com/DavidSailas', external: true },
  { label: 'Résumé', value: 'Download PDF', href: '/resume.pdf', external: true },
];

const facts = [
  { label: 'Based in', value: 'Minglanilla, Cebu, Philippines' },
  { label: 'Currently', value: 'Developer & IT Support, JMS One IT' },
  { label: 'Works with', value: 'Laravel, Next.js, MySQL' },
];

// Re-read the database at most once a minute (saving in /admin refreshes it instantly).
export const revalidate = 60;

export default async function Home() {
  const [projects, photos, testimonials] = await Promise.all([getProjects(), getGallery(), getTestimonials()]);

  // The home page only shows projects that are live or finished. Everything else is on /projects.
  const showcase = projects.filter((p) => p.status === 'live' || p.status === 'completed');
  const homeProjects = showcase.length > 0 ? showcase : projects;

  return (
    <main id="main" className="bg-ink text-off min-h-screen">
      <Navbar />

      {/* ---------------- Hero ---------------- */}
      <section
        className="relative min-h-screen bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/bg.webp')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/10 to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl items-center px-6 pb-32 pt-28 md:px-8">
          <div className="max-w-2xl">
            <Reveal delay={0.1}>
              <span className="mb-5 flex w-fit items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                Developer & IT Support at JMS One IT
              </span>
            </Reveal>

            <Reveal delay={0.2}>
              <p className="text-sm font-medium text-accent-2 md:text-base">Software Engineer · Cebu, Philippines</p>
            </Reveal>

            <Reveal delay={0.3}>
              <h1 className="mt-5 font-display leading-[0.9]">
                <span className="block text-4xl font-medium tracking-tight text-muted md:text-6xl">David</span>
                <span className="block text-6xl font-bold tracking-tight text-off md:text-[7.5rem]">Villondo</span>
              </h1>
            </Reveal>

            <Reveal delay={0.45}>
              <p className="mt-6 max-w-md text-base leading-relaxed text-muted md:text-lg">
                I build and support reliable web systems, from ticketing platforms for real companies to day-to-day IT support.
              </p>
            </Reveal>

            <Reveal delay={0.6}>
              <div className="mt-10 flex flex-wrap items-center gap-3 md:gap-4">
                <a
                  href="#projects"
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-off px-7 text-sm font-semibold text-ink transition-colors hover:bg-accent-2"
                >
                  View projects
                  <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </a>
                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center rounded-full border border-line px-7 text-sm font-medium text-off transition-colors hover:border-accent/60 hover:bg-white/5"
                >
                  Résumé
                </a>
                <a
                  href="#contact"
                  className="inline-flex h-12 items-center px-3 text-sm font-medium text-muted transition-colors hover:text-off"
                >
                  Get in touch
                </a>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Bottom row: socials + scroll cue */}
        <div className="absolute inset-x-0 bottom-6 z-10 flex flex-col-reverse items-center gap-4 px-6 md:bottom-8 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
            {socials.map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-accent-2">
                {label}
              </a>
            ))}
          </div>

          <div className="hidden items-center gap-2 text-xs text-faint md:flex">
            Scroll
            <ArrowDown size={14} className="animate-bounce" />
          </div>
        </div>
      </section>

      <Highlights />

      {/* ---------------- About ---------------- */}
      <section id="about" className="relative scroll-mt-20 border-t border-line">
        <div className="grid min-h-[640px] md:grid-cols-2">
          <div className="flex items-center px-6 py-20 md:px-16 md:py-0">
            <Reveal className="max-w-lg">
              <p className="flex items-center gap-3 text-sm font-medium text-accent">
                <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
                About
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-off md:text-[2.5rem]">
                A developer who also keeps systems running
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-muted">
                I’m David, a developer and IT support at JMS One IT. I build Laravel web applications, including
                IT ticketing systems for real companies, and I enjoy breaking complex problems down into simple,
                working code. I’m a Bachelor of Science in Information Technology graduate focused on helping teams
                build better digital experiences.
              </p>

              <dl className="mt-10 divide-y divide-line border-y border-line text-sm">
                {facts.map((fact) => (
                  <div key={fact.label} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3.5">
                    <dt className="text-faint">{fact.label}</dt>
                    <dd className="text-off">{fact.value}</dd>
                  </div>
                ))}
              </dl>

              <a
                href={`mailto:${EMAIL}`}
                className="group mt-8 inline-flex items-center gap-2 text-sm font-medium text-accent-2 transition-colors hover:text-accent"
              >
                {EMAIL}
                <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </Reveal>
          </div>

          <div className="relative min-h-[420px] overflow-hidden bg-ink md:min-h-full">
            <div
              className="absolute inset-0"
              style={{ background: 'radial-gradient(60% 55% at 50% 45%, rgba(79,157,255,0.10), transparent 70%)' }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/bg1.webp"
              alt="David Villondo"
              className="absolute inset-0 h-full w-full scale-100 object-contain object-bottom"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-transparent via-55% to-ink" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/60 via-transparent to-transparent md:from-ink/40" />
          </div>
        </div>
      </section>

      {/* ---------------- Content sections ---------------- */}
      <div className="mx-auto max-w-6xl px-6 md:px-8">
        <section id="projects" className="scroll-mt-20 border-t border-line py-24 md:py-32">
          <SectionHeading
            eyebrow="Projects"
            title="Selected work"
            description="Systems I have built and deployed, plus capstone and academic projects."
            action={
              <Link
                href="/projects"
                className="group inline-flex h-10 items-center gap-2 rounded-full border border-line px-5 text-sm font-medium text-off transition-colors hover:border-accent/60 hover:bg-white/5"
              >
                View all projects
                <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            }
          />
          <ProjectGrid projects={homeProjects} limit={7} prioritizeLive />
        </section>

        <Experience />
        <TechStack />
        <Education />
        <Certificates />
        <Testimonials items={testimonials} />
        <Gallery photos={photos} />
      </div>

      {/* ---------------- Contact / Footer ---------------- */}
      <footer id="contact" className="mt-32 scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-6 py-24 md:px-8 md:py-32">
          <Reveal className="grid gap-14 md:grid-cols-[1.2fr_1fr] md:gap-20">
            <div>
              <p className="flex items-center gap-3 text-sm font-medium text-accent">
                <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
                Contact
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-off md:text-5xl">
                Open to collaborations and new opportunities.
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
                Have a project in mind or want to work together? Send me a message and I’ll get back to you.
              </p>
              <a
                href={`mailto:${EMAIL}`}
                className="group mt-9 inline-flex h-12 items-center gap-2 rounded-full bg-off px-7 text-sm font-semibold text-ink transition-colors hover:bg-accent-2"
              >
                Send an email
                <ArrowUpRight size={16} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>

            <ul className="divide-y divide-line self-start border-y border-line">
              {contactLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group flex items-center justify-between gap-4 py-5 transition-colors"
                  >
                    <span>
                      <span className="block text-sm text-faint">{item.label}</span>
                      <span className="mt-0.5 block break-all text-off transition-colors group-hover:text-accent-2">{item.value}</span>
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="shrink-0 text-faint transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-2"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <div className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8 text-sm text-faint">
            <p>© {new Date().getFullYear()} David Villondo</p>
            <p>Built with Next.js · Cebu, Philippines</p>
          </div>
        </div>
      </footer>
    </main>
  );
}

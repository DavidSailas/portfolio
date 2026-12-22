import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Code2 } from 'lucide-react';
import Navbar from '../../components/Navbar';
import ProjectMedia from '../../components/ProjectMedia';
import Reveal from '../../components/Reveal';
import StatusBadge from '../../components/StatusBadge';
import { getProjects } from '../../lib/content';

// Re-read the database at most once a minute (saving in /admin refreshes it instantly).
export const revalidate = 60;

type PageProps = { params: Promise<{ slug: string }> };

function longDate(value: string): string {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function hostOf(url?: string): string | null {
  if (!url) return null;
  try {
    return new URL(url).host;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getProjects()).find((p) => p.slug === slug);
  if (!project) return { title: 'Project not found' };
  return { title: project.title, description: project.description };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;

  const images = [project.image, ...(project.gallery ?? [])].filter((src): src is string => Boolean(src));
  const paragraphs = (project.details ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const features = project.features ?? [];
  const hasBody = paragraphs.length > 0 || features.length > 0;
  const host = hostOf(project.liveUrl);

  const info: { label: string; value: string }[] = [
    { label: 'Category', value: project.category },
    ...(project.role ? [{ label: 'My role', value: project.role }] : []),
    ...(project.client ? [{ label: 'Built for', value: project.client }] : []),
    { label: 'Date', value: longDate(project.date) },
  ];

  return (
    <main id="main" className="min-h-screen bg-ink text-off">
      <Navbar />

      <article className="mx-auto max-w-6xl px-6 pb-24 pt-28 md:px-8 md:pb-32 md:pt-36">
        <Reveal y={10}>
          <Link
            href="/projects"
            className="group mb-10 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-off"
          >
            <ArrowLeft size={15} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
            All projects
          </Link>
        </Reveal>

        <Reveal delay={0.05}>
          <header className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <StatusBadge status={project.status} />
              <span className="font-medium text-accent-2">{project.category}</span>
            </div>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl">{project.title}</h1>
            <p className="mt-6 text-lg leading-relaxed text-muted md:text-xl">{project.description}</p>

            {(project.liveUrl || project.codeUrl) && (
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-12 items-center gap-2 rounded-full bg-off px-7 text-sm font-semibold text-ink transition-colors hover:bg-accent-2"
                  >
                    Visit live site
                    <ArrowUpRight size={16} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                )}
                {project.codeUrl && (
                  <a
                    href={project.codeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-7 text-sm font-medium text-off transition-colors hover:border-accent/60 hover:bg-white/5"
                  >
                    <Code2 size={16} /> Source code
                  </a>
                )}
              </div>
            )}
          </header>
        </Reveal>

        <Reveal delay={0.1} className="mt-14">
          <ProjectMedia title={project.title} images={images} host={host} position={project.imagePosition} />
        </Reveal>

        <div className={`mt-16 grid gap-12 md:mt-20 ${hasBody ? 'lg:grid-cols-[1fr_20rem] lg:gap-16' : 'max-w-xl'}`}>
          {hasBody && (
            <div className="space-y-14">
              {paragraphs.length > 0 && (
                <Reveal>
                  <h2 className="font-display text-2xl font-semibold tracking-tight">Overview</h2>
                  <div className="mt-5 space-y-5 text-[17px] leading-relaxed text-muted">
                    {paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </Reveal>
              )}

              {features.length > 0 && (
                <Reveal>
                  <h2 className="font-display text-2xl font-semibold tracking-tight">Key features</h2>
                  <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 rounded-xl border border-line bg-panel/50 p-4">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent-2">
                          <Check size={12} strokeWidth={2.5} />
                        </span>
                        <span className="text-[15px] leading-snug text-off/90">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>
          )}

          <Reveal delay={0.05} className="lg:sticky lg:top-28 lg:self-start">
            <aside aria-label="Project information" className="rounded-2xl border border-line bg-panel/60 p-6">
              <h2 className="text-sm font-semibold text-off">Project info</h2>
              <dl className="mt-4 divide-y divide-line text-sm">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-faint">Status</dt>
                  <dd>
                    <StatusBadge status={project.status} />
                  </dd>
                </div>
                {info.map((item) => (
                  <div key={item.label} className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="shrink-0 text-faint">{item.label}</dt>
                    <dd className="text-right text-off">{item.value}</dd>
                  </div>
                ))}
              </dl>

              {project.tags.length > 0 && (
                <div className="mt-5 border-t border-line pt-5">
                  <h3 className="text-sm text-faint">Built with</h3>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <li key={tag} className="rounded-md border border-line bg-white/[0.03] px-2 py-1 text-xs text-muted">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </Reveal>
        </div>

        {next && (
          <Reveal className="mt-24 md:mt-32">
            <Link
              href={`/projects/${next.slug}`}
              className="group flex items-center justify-between gap-6 rounded-2xl border border-line bg-panel/50 p-6 transition-colors hover:border-accent/40 hover:bg-panel md:p-8"
            >
              <span>
                <span className="block text-sm text-faint">Next project</span>
                <span className="mt-1 block font-display text-2xl font-semibold tracking-tight md:text-3xl">{next.title}</span>
              </span>
              <ArrowRight size={22} className="shrink-0 text-muted transition-all duration-200 group-hover:translate-x-1 group-hover:text-accent-2" />
            </Link>
          </Reveal>
        )}
      </article>
    </main>
  );
}

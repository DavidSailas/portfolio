import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import ProjectGrid from '../components/ProjectGrid';
import SectionHeading from '../components/SectionHeading';
import { getProjects } from '../lib/content';

// Re-read the database at most once a minute (saving in /admin refreshes it instantly).
export const revalidate = 60;

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <main id="main" className="min-h-screen bg-ink text-off">
      <Navbar />

      <div className="mx-auto max-w-6xl px-6 py-28 md:px-8 md:py-36">
        <Link
          href="/#projects"
          className="group mb-10 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-off"
        >
          <ArrowLeft size={15} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
          Back to home
        </Link>

        <SectionHeading
          as="h1"
          eyebrow="Portfolio"
          title="All projects"
          description="Systems I have built for companies and clients, plus internship, capstone, and academic work. Filter by category to narrow it down."
          action={
            <p className="text-sm text-muted">
              {projects.length} project{projects.length === 1 ? '' : 's'}
            </p>
          }
        />

        <ProjectGrid projects={projects} showFilters />
      </div>
    </main>
  );
}

import ProjectCard from './ProjectCard';
import { projects } from '../data/projects';

interface ProjectGridProps {
  /** If provided, only show this many projects. Omit to show all. */
  limit?: number;
}

export default function ProjectGrid({ limit }: ProjectGridProps) {
  // Newest work first — sorted by each project's `date` field (YYYY-MM).
  const sortedProjects = [...projects].sort((a, b) => (a.date < b.date ? 1 : -1));
  const displayProjects = limit ? sortedProjects.slice(0, limit) : sortedProjects;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {displayProjects.map((p) => (
        <ProjectCard key={p.index} {...p} />
      ))}
    </div>
  );
}

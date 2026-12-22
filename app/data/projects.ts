export type ProjectStatus = 'live' | 'completed' | 'in_progress' | 'archived';

export const statusLabels: Record<ProjectStatus, string> = {
  live: 'Live',
  completed: 'Completed',
  in_progress: 'In progress',
  archived: 'Archived',
};

export interface Project {
  index: string;
  category: string;
  title: string;
  description: string;
  tags: string[];
  image?: string;
  imagePosition?: 'top' | 'center' | 'bottom';
  /** Your part in the project, shown on the card (optional). */
  role?: string;
  codeUrl?: string;
  liveUrl?: string;
  /** live = running for real users, completed = finished but not online, in_progress, archived. */
  status?: ProjectStatus;
  /** Who it was built for, e.g. a company or client. */
  client?: string;
  /** Longer overview shown on the project's own page. Separate paragraphs with a blank line. */
  details?: string;
  /** Key features, shown as a list on the project's own page. */
  features?: string[];
  /** Extra screenshots shown on the project's own page. */
  gallery?: string[];
  /** Web address of the project's page, e.g. "jms-it-ticketing". Created automatically. */
  slug?: string;
  /**
   * When this project was last worked on, format: 'YYYY-MM-DD'.
   * Used to sort projects (newest first) and to show the "Recently
   * Updated" badge on cards.
   */
  date: string;
}

export const projects: Project[] = [
  {
    index: '01',
    category: 'Company Work',
    title: 'JMS IT Ticketing',
    description:
      'An IT ticketing system built for JMS One IT, where partner companies log issues and admins assign them to IT engineers. Includes role-based dashboards, reports, and a booking schedule.',
    tags: ['Laravel', 'PHP', 'ITSM', 'Ticketing', 'cPanel'],
    image: '/projects/jms-it-ticketing.png',
    imagePosition: 'top',
    role: 'Developer — built and deployed',
    codeUrl: 'https://github.com/DavidSailas/jms-it-ticketing.git',
    liveUrl: 'https://itkonek.jmsoneit.com/',
    status: 'live',
    client: 'JMS One IT',
    details:
      'A ticketing system for JMS One IT and the partner companies it supports. Partner companies log their IT problems, and the admins assign each ticket to an IT engineer, so every issue has an owner and a clear status.\n\nI built it with Laravel and deployed it on cPanel.',
    features: [
      'Partner companies can log support tickets',
      'Admins assign tickets to IT engineers',
      'Role-based dashboards for admins and IT engineers',
      'Reports and a booking schedule',
    ],
    date: '2026-10-06',
  },
  {
    index: '02',
    category: 'Client Work',
    title: 'Crest IT Ticketing',
    description:
      'A web-based IT service management (ITSM) platform built for Crest to log, track, and resolve support tickets, with role-based access, engineer assignment, and exportable reports.',
    tags: ['Laravel', 'PHP', 'ITSM', 'Ticketing', 'cPanel'],
    image: '/projects/crest-it-ticketing.png',
    imagePosition: 'top',
    role: 'Developer — built and deployed',
    codeUrl: 'https://github.com/DavidSailas/crest-it-ticketing.git',
    liveUrl: 'https://itsm.jmsoneit.com/',
    status: 'live',
    client: 'Crest',
    details:
      'A web-based IT service management platform built for Crest. It gives the company one place to log, track and resolve support tickets, with the right access for each role.\n\nI built it with Laravel and deployed it on cPanel.',
    features: ['Log, track and resolve support tickets', 'Role-based access', 'Engineer assignment', 'Exportable reports'],
    date: '2026-09-28',
  },
  {
    index: '03',
    category: 'Client Work',
    title: 'Commis Portfolio',
    description:
      'A culinary-themed personal portfolio built for a client — a Commis I chef showcasing hot & cold kitchen, pastry, and food safety experience. Styled as a kitchen order-ticket / KDS board, with a photo gallery of plated dishes, light/dark theming, and a mobile navigation drawer.',
    tags: ['Next.js', 'TypeScript', 'CSS', 'Responsive Design'],
    image: '/projects/commis-portfolio.webp',
    imagePosition: 'top',
    role: 'Developer — designed and built',
    codeUrl: 'https://github.com/DavidSailas/commis-portfolio.git',
    liveUrl: 'https://lovelyromano.vercel.app',
    date: '2026-07-27',
  },
  {
    index: '04',
    category: 'Client Work',
    title: 'Kitchen Steward Portfolio',
    description:
      'A responsive personal portfolio built for a hospitality client — a kitchen steward showcasing experience across the Philippines, Qatar, and Canada. Includes light/dark theming, a mobile navigation drawer, and a résumé download.',
    tags: ['Next.js', 'TypeScript', 'CSS', 'Responsive Design'],
    image: '/projects/steward-portfolio.webp',
    imagePosition: 'top',
    role: 'Developer — designed and built',
    codeUrl: 'https://github.com/DavidSailas/steward-portfolio.git',
    liveUrl: 'https://brianromano.vercel.app',
    date: '2026-07-25',
  },
  {
    index: '05',
    category: 'Client Work',
    title: 'Thrifty',
    description: 'E-commerce interface for apparel retail, built for a client.',
    tags: ['Java', 'MySQL'],
    codeUrl: 'https://github.com/bargamento142/Thrifty-Tshirt.git',
    date: '2026-05-01',
  },
  {
    index: '06',
    category: 'Internship',
    title: 'LGSA',
    description: 'Customized educational management system built for Lamb of God Special Education Academy.',
    tags: ['React', 'JavaScript'],
    image: '/projects/lgsa.webp',
    codeUrl: 'https://github.com/DavidSailas/LOGSEA.git',
    liveUrl: 'https://logsea.vercel.app',
    date: '2026-04-10',
  },
  {
    index: '07',
    category: 'Capstone',
    title: 'SGRMS',
    description: 'School Guidance Record Management System — a robust solution for automating student record tracking.',
    tags: ['PHP', 'Laravel', 'MySQL'],
    codeUrl: 'https://github.com/cjabendan/School-Guidance-Record-Management-System-SGRMS-.git',
    date: '2026-03-25',
  },
  {
    index: '08',
    category: 'Academic',
    title: 'BTT',
    description: 'Bank Transaction Tracker — a Java-based financial monitoring tool.',
    tags: ['Java', 'MySQL'],
    codeUrl: 'https://github.com/DavidSailas/Bank-Transaction-Tracker.git',
    date: '2024-07-25',
  },
  {
    index: '09',
    category: 'Academic',
    title: 'Retail-Store',
    description: 'Integrated sales and inventory management system.',
    tags: ['Java', 'MySQL'],
    codeUrl: 'https://github.com/DavidSailas/Retail-store.git',
    date: '2024-07-20',
  },
];

/** A project as the public pages use it: always has a web address and a status. */
export type PublicProject = Project & { slug: string; status: ProjectStatus };

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'project'
  );
}

/** Fills in the web address, status and numbering, and makes sure every address is unique. */
export function finalizeProjects(list: Project[]): PublicProject[] {
  const used = new Map<string, number>();
  return list.map((p, i) => {
    const base = p.slug || slugify(p.title);
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    return {
      ...p,
      index: String(i + 1).padStart(2, '0'),
      slug: count > 1 ? `${base}-${count}` : base,
      status: p.status ?? (p.liveUrl ? 'live' : 'completed'),
    };
  });
}

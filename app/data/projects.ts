export interface Project {
  index: string;
  category: string;
  title: string;
  description: string;
  tags: string[];
  image?: string;
  imagePosition?: 'top' | 'center' | 'bottom';
  codeUrl?: string;
  liveUrl?: string;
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
    category: 'Client Work',
    title: 'Commis Portfolio',
    description:
      'A culinary-themed personal portfolio built for a client — a Commis I chef showcasing hot & cold kitchen, pastry, and food safety experience. Styled as a kitchen order-ticket / KDS board, with a photo gallery of plated dishes, light/dark theming, and a mobile navigation drawer.',
    tags: ['Next.js', 'TypeScript', 'CSS', 'Responsive Design'],
    image: '/projects/commis-portfolio.png',
    imagePosition: 'top',
    codeUrl: 'https://github.com/DavidSailas/commis-portfolio.git',
    liveUrl: 'https://lovelyromano.vercel.app',
    date: '2026-07-27',
  },
  {
    index: '02',
    category: 'Client Work',
    title: 'Kitchen Steward Portfolio',
    description:
      'A responsive personal portfolio built for a hospitality client — a kitchen steward showcasing experience across the Philippines, Qatar, and Canada. Includes light/dark theming, a mobile navigation drawer, and a résumé download.',
    tags: ['Next.js', 'TypeScript', 'CSS', 'Responsive Design'],
    image: '/projects/steward-portfolio.png',
    imagePosition: 'top',
    codeUrl: 'https://github.com/DavidSailas/steward-portfolio.git',
    liveUrl: 'https://brianromano.vercel.app',
    date: '2026-07-25',
  },
  {
    index: '03',
    category: 'Featured',
    title: 'ITKonek V2',
    description: 'A personal iteration of the ITKonek mobile platform, featuring improved architecture and UI/UX.',
    tags: ['React Native', 'Expo', 'Supabase', 'Firebase'],
    image: '/projects/itkonek-v2.png',
    imagePosition: 'center',
    codeUrl: 'https://github.com/DavidSailas/ITKonek-v2.git',
    date: '2026-07-20',
  },
  {
    index: '04',
    category: 'Client Work',
    title: 'Thrifty',
    description: 'E-commerce interface for apparel retail, built for a client.',
    tags: ['Java', 'MySQL'],
    codeUrl: 'https://github.com/bargamento142/Thrifty-Tshirt.git',
    date: '2026-05-01',
  },
  {
    index: '05',
    category: 'Internship',
    title: 'ITKonek',
    description: 'Mobile platform for booking IT services developed during internship.',
    tags: ['Expo', 'Firebase'],
    image: '/projects/itkonek.png',
    codeUrl: 'https://github.com/DavidSailas/ITKonek.git',
    date: '2026-04-14',
  },
  {
    index: '06',
    category: 'Internship',
    title: 'LGSA',
    description: 'Customized educational management system built for Lamb of God Special Education Academy.',
    tags: ['React', 'JavaScript'],
    image: '/projects/lgsa.png',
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

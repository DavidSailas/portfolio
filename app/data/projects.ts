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
   * When this project was last worked on, format: 'YYYY-MM'.
   * Used to sort projects (newest first) and to show the "Recently
   * Updated" badge on cards. ⚠️ Please double-check/adjust these to
   * the real dates — they're placeholders based on your original list order.
   */
  date: string;
}

export const projects: Project[] = [
  {
    index: '01',
    category: 'Featured',
    title: 'ITKonek V2',
    description: 'A personal iteration of the ITKonek mobile platform, featuring improved architecture and UI/UX.',
    tags: ['React Native', 'Expo', 'Supabase', 'Firebase'],
    image: '/projects/itkonek-v2.png',
    imagePosition: 'center',
    codeUrl: 'https://github.com/DavidSailas/ITKonek-v2.git',
    date: '2025-06',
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
    date: '2025-04',
  },
  {
    index: '03',
    category: 'Internship',
    title: 'LGSA',
    description: 'Customized educational management system built for Lamb of God Special Education Academy.',
    tags: ['React', 'JavaScript'],
    image: '/projects/lgsa.png',
    codeUrl: 'https://github.com/DavidSailas/LOGSEA.git',
    liveUrl: 'https://logsea.vercel.app',
    date: '2024-11',
  },
  {
    index: '04',
    category: 'Internship',
    title: 'ITKonek',
    description: 'Mobile platform for booking IT services developed during internship.',
    tags: ['Expo', 'Firebase'],
    image: '/projects/itkonek.png',
    codeUrl: 'https://github.com/DavidSailas/ITKonek.git',
    date: '2024-09',
  },
  {
    index: '05',
    category: 'Capstone',
    title: 'SGRMS',
    description: 'School Guidance Record Management System — a robust solution for automating student record tracking.',
    tags: ['PHP', 'Laravel', 'MySQL'],
    codeUrl: 'https://github.com/cjabendan/School-Guidance-Record-Management-System-SGRMS-.git',
    date: '2024-06',
  },
  {
    index: '06',
    category: 'Academic',
    title: 'BTT',
    description: 'Bank Transaction Tracker — a Java-based financial monitoring tool.',
    tags: ['Java', 'MySQL'],
    codeUrl: 'https://github.com/DavidSailas/Bank-Transaction-Tracker.git',
    date: '2023-11',
  },
  {
    index: '07',
    category: 'Academic',
    title: 'Thrifty',
    description: 'E-commerce interface for apparel retail.',
    tags: ['Java', 'MySQL'],
    codeUrl: 'https://github.com/bargamento142/Thrifty-Tshirt.git',
    date: '2023-09',
  },
  {
    index: '08',
    category: 'Academic',
    title: 'Retail-Store',
    description: 'Integrated sales and inventory management system.',
    tags: ['Java', 'MySQL'],
    codeUrl: 'https://github.com/DavidSailas/Retail-store.git',
    date: '2023-08',
  },
];

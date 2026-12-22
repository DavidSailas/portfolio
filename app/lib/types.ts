/** Shapes returned by the /api/admin/* routes (used by both server and admin UI). */

export interface AdminPhoto {
  id: number;
  src: string;
  caption: string;
  alt: string | null;
  sortOrder: number;
}

export interface AdminProject {
  id: number;
  title: string;
  description: string;
  category: string;
  tags: string[];
  image: string | null;
  imagePosition: 'top' | 'center' | 'bottom';
  role: string | null;
  codeUrl: string | null;
  liveUrl: string | null;
  date: string;
  status: 'live' | 'completed' | 'in_progress' | 'archived';
  /** False = hidden from the public site. */
  visible: boolean;
  client: string | null;
  details: string | null;
  features: string[];
  /** Extra screenshots (stored images). */
  gallery: { id: number; src: string }[];
}

export interface AdminTestimonial {
  id: number;
  quote: string;
  name: string;
  title: string;
  sortOrder: number;
}

export interface AdminUser {
  id: number;
  email: string;
  createdAt: string;
  lastLoginAt: string | null;
  isYou: boolean;
}

export interface SessionInfo {
  /** True when the database settings and SESSION_SECRET are present. */
  configured: boolean;
  authenticated: boolean;
  email?: string;
  /** The database could not be reached or set up. */
  databaseError?: boolean;
  /** The admin_users table is empty and there is no ADMIN_EMAIL / ADMIN_PASSWORD_HASH to start from. */
  needsAdmin?: boolean;
}

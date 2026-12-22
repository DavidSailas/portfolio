export interface Testimonial {
  quote: string;
  name: string;
  title: string;
}

/**
 * Fallback testimonials, used only when the admin database is not connected
 * (or is empty). Normally you manage these from /admin.
 */
export const testimonials: Testimonial[] = [];

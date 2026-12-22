export interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
}

/**
 * Keep this album small and professional (about 3–8 photos): graduation, events or
 * seminars, your workspace, the team (only with their permission). Avoid casual or
 * party photos, and photos that show other people or exact locations.
 *
 * To add one: put the image in /public/gallery/ (WebP, about 1200px wide is plenty)
 * and add an entry below. The section hides itself when this list is empty.
 */
export const gallery: GalleryPhoto[] = [
  {
    src: '/gallery/graduation.webp',
    alt: 'David Villondo in a graduation cap and gown',
    caption: 'Graduation — BS Information Technology, 2026',
  },
];

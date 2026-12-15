import type { ImageMetadata } from 'astro';

/**
 * The profile photo, if one has been added at src/assets/profile/photo.(jpg|jpeg|png|webp|avif).
 * Optional on purpose: every page renders cleanly without it.
 */
const found = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/profile/photo.{jpg,jpeg,png,webp,avif}',
  {
    eager: true,
  },
);

export const photo: ImageMetadata | undefined = Object.values(found)[0]?.default;

import type { ImageMetadata } from 'astro';

/**
 * Summer-school photos, picked up from src/assets/summer-schools/<page name>/ when the site builds.
 * Drop JPG, PNG or WebP files into that folder and they appear on the page, in file-name order
 * (name them 01-…, 02-… to choose the order). Astro resizes and compresses them.
 */
const files = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/summer-schools/*/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true },
);

export interface Photo {
  file: string;
  image: ImageMetadata;
}

export const photosFor = (id: string): Photo[] =>
  Object.entries(files)
    .map(([path, mod]) => {
      const parts = path.split('/');
      return { folder: parts.at(-2), file: parts.at(-1) ?? '', image: mod.default };
    })
    .filter((p) => p.folder === id)
    .sort((a, b) => a.file.localeCompare(b.file, undefined, { numeric: true }))
    .map(({ file, image }) => ({ file, image }));

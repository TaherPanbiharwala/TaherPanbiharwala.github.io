import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Experience = CollectionEntry<'experience'>;
export type Update = CollectionEntry<'updates'>;
export type ArchiveItem = CollectionEntry<'archive'>;

export const getProjects = async (): Promise<Project[]> =>
  (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);

export const getExperience = async (): Promise<Experience[]> =>
  (await getCollection('experience')).sort((a, b) => b.data.sortDate.valueOf() - a.data.sortDate.valueOf());

export const getUpdates = async (): Promise<Update[]> =>
  (await getCollection('updates')).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

export const getArchive = async (): Promise<ArchiveItem[]> =>
  (await getCollection('archive', (e) => !e.data.hidden)).sort(
    (a, b) => b.data.year - a.data.year || a.data.title.localeCompare(b.data.title),
  );

export const projectHref = (p: Project): string => `/projects/${p.id}`;

/** "Sep 2026" style dates, rendered in UTC so build machines in any timezone agree. */
export const monthYear = (d: Date): string =>
  d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export const isoDate = (d: Date): string => d.toISOString().slice(0, 10);

/**
 * Turn a display value such as "91.46%", "52,474", "+148%" or "4.3 GB" into the data
 * attributes scripts/site.ts needs to count it up. Non-numeric values return null (shown as-is).
 */
export function countAttrs(value: string): Record<string, string> | null {
  const m = value.match(/^([^\d]*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const [, prefix, num, suffix] = m;
  const decimals = num.includes('.') ? num.split('.')[1].length : 0;
  return {
    'data-count': num.replace(/,/g, ''),
    'data-decimals': String(decimals),
    'data-prefix': prefix,
    'data-suffix': suffix,
    'data-grouped': String(num.includes(',')),
  };
}

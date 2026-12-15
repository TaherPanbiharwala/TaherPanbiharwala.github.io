// Refresh the "more projects" archive from the GitHub API.
// Run with:  npm run sync:github   (Node 22 runs this TypeScript file directly, no build step)
//
// Curated entries in src/content/archive.json are never overwritten. New public repos are
// appended with `hidden: true` so nothing appears on the site until you review it.

import { readFile, writeFile } from 'node:fs/promises';

const USER = 'TaherPanbiharwala';
const FILE = new URL('../src/content/archive.json', import.meta.url);

// Repos shown elsewhere on the site (flagships, experience) or not worth listing.
const EXCLUDE = new Set([
  'CompanyBrain',
  'EgoAnnotate',
  'Waiter-chatbot',
  'mobilenetv2-plantdoc-adaptation',
  'Deepfake-Detection',
  'CrazyWorld-VR',
  'xibotix',
  'Portfolio_Website',
  `${USER}.github.io`,
  USER,
]);

type Repo = {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  created_at: string;
  fork: boolean;
  archived: boolean;
};

type Entry = { id: string; repo: string; [key: string]: unknown };

const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-sync' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const res = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`, { headers });
if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
const repos = ((await res.json()) as Repo[]).filter((r) => !r.fork && !EXCLUDE.has(r.name));

const entries = JSON.parse(await readFile(FILE, 'utf8')) as Entry[];
const known = new Set(entries.map((e) => e.id));
const live = new Set(repos.map((r) => r.name));

const added = repos
  .filter((r) => !known.has(r.name))
  .map((r) => ({
    id: r.name,
    title: r.name.replace(/[-_]+/g, ' '),
    description: r.description ?? 'TODO: describe this project.',
    repo: r.html_url,
    domain: 'ai-ml',
    language: r.language === 'Jupyter Notebook' ? 'Python' : r.language,
    year: Number(r.created_at.slice(0, 4)),
    skills: [],
    hidden: true,
  }));

const gone = entries.filter((e) => !live.has(e.id)).map((e) => e.id);

if (added.length) {
  await writeFile(FILE, JSON.stringify([...entries, ...added], null, 2) + '\n');
}
console.log(`archive: ${entries.length} curated, ${added.length} added (hidden), ${gone.length} missing on GitHub`);
for (const a of added) console.log(`  + ${a.id}  → review its description, domain and skills, then set hidden: false`);
for (const g of gone) console.log(`  ? ${g}  is no longer public on GitHub; consider removing it`);

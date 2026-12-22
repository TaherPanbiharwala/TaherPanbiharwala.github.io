import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { SKILL_IDS } from './data/skills';

/** Every skill reference must exist in src/data/skills.ts — typos fail the build. */
const skill = z.enum(SKILL_IDS);
const cluster = z.enum(['retrieval', 'vision', 'edge', 'adaptation', 'agents', 'xr']);

const link = z.object({
  label: z.string(),
  href: z.string(),
  icon: z.string().default('arrow-up-right'),
  note: z.string().optional(),
});

const metric = z.object({
  value: z.string(),
  label: z.string(),
});

/** Grid-placed architecture diagram, rendered as animated SVG by components/kit/PipelineDiagram. */
const diagram = z.object({
  caption: z.string().optional(),
  columns: z.number().int().positive(),
  nodes: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      sub: z.string().optional(),
      col: z.number().int().nonnegative(),
      row: z.number().int().nonnegative(),
      kind: z.enum(['input', 'step', 'store', 'output', 'guard']).default('step'),
    }),
  ),
  edges: z.array(z.object({ from: z.string(), to: z.string() })),
});

/** The résumé page renders these verbatim, so the PDF and the site say the same thing. */
const resumeEntry = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  date: z.string(),
  href: z.string().optional(),
  bullets: z.array(z.string()).min(1),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    kicker: z.string(),
    summary: z.string(),
    date: z.string(),
    sortDate: z.coerce.date(),
    context: z.string(),
    order: z.number(),
    /** microsite = custom page with its own identity; standard = templated project page */
    tier: z.enum(['microsite', 'standard']).default('standard'),
    cluster,
    glyph: z.enum(['hand', 'rrf', 'unfreeze', 'graph', 'meso', 'ik', 'voice']),
    skills: z.array(skill).min(1),
    /** Headline numbers; the first two make the result line under the project's summary. */
    metrics: z.array(metric).default([]),
    links: z.array(link),
    diagram: diagram.optional(),
    /** Only projects on the PDF résumé have this; the /resume page lists exactly those. */
    resume: resumeEntry.optional(),
  }),
});

const experience = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/experience' }),
  schema: z.object({
    role: z.string(),
    org: z.string(),
    location: z.string().optional(),
    start: z.string(),
    end: z.string(),
    sortDate: z.coerce.date(),
    summary: z.string(),
    bullets: z.array(z.string()).min(1),
    skills: z.array(skill),
    /** Optional before/after latency ranges in seconds, drawn as an animated comparison. */
    latency: z
      .object({
        before: z.tuple([z.number(), z.number()]),
        after: z.tuple([z.number(), z.number()]),
        max: z.number(),
      })
      .optional(),
    links: z.array(link).default([]),
    resume: resumeEntry,
  }),
});

/**
 * Summer schools: one page each at /experience/<file name>, listed under Experience & education on the
 * home page. The Markdown body is the write-up; photos come from src/assets/summer-schools/<file name>/.
 */
const summerSchools = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/summer-schools' }),
  schema: z.object({
    title: z.string(),
    org: z.string(),
    short: z.string(),
    place: z.string(),
    start: z.string(),
    /** Left out for a programme that fits in one month. */
    end: z.string().optional(),
    sortDate: z.coerce.date(),
    /** One sentence for the home page's experience list and the page's description. */
    summary: z.string(),
    /** The project built there, by its file name in src/content/projects. */
    project: reference('projects'),
    /** Optional photo captions, keyed by file name. A caption also becomes the photo's alt text. */
    captions: z.record(z.string(), z.string()).default({}),
  }),
});

const archive = defineCollection({
  loader: file('src/content/archive.json'),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    repo: z.string(),
    domain: z.enum(['ai-ml', 'vision', 'xr', 'systems', 'web']),
    language: z.string().nullable(),
    year: z.number().int(),
    skills: z.array(skill).default([]),
    hidden: z.boolean().default(false),
  }),
});

export const collections = { projects, experience, summerSchools, archive };

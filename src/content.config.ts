import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { SKILL_IDS } from './data/skills';

/** Every skill reference must exist in src/data/skills.ts — typos fail the build. */
const skill = z.enum(SKILL_IDS);
const cluster = z.enum(['retrieval', 'vision', 'edge', 'adaptation', 'agents']);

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
    glyph: z.enum(['hand', 'rrf', 'unfreeze', 'graph']),
    skills: z.array(skill).min(1),
    metrics: z.array(metric).min(1),
    links: z.array(link),
    diagram: diagram.optional(),
    resume: resumeEntry,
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

const updates = defineCollection({
  loader: file('src/content/updates.json'),
  schema: z.object({
    date: z.coerce.date(),
    title: z.string(),
    summary: z.string(),
    href: z.string().optional(),
    tag: z.enum(['release', 'result', 'career', 'event', 'education']),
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

export const collections = { projects, experience, updates, archive };

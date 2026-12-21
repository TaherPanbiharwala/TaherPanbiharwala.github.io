/**
 * Recorded CompanyBrain answers, transcribed by hand from eval/a17-report.md in
 * https://github.com/TaherPanbiharwala/CompanyBrain at commit 4806c07. The answers were generated on 2026-07-30
 * over the repo's fictional test company (test/fixtures/a17-corpus), with the earlier two-method search. The
 * `retrieved` lists are that run's own rankings, so a citation [n] is position n in its list.
 *
 * `currentTop8` is the current four-method ranking for one question, from eval/top8-baseline.txt (same commit).
 */

export interface CorpusDoc {
  title: string;
  /** what kind of document it is, in plain words */
  kind: string;
}

/** The 12 documents of the test company, keyed by slug. Titles are their front-matter titles. */
export const corpus: Record<string, CorpusDoc> = {
  '2026-06-03-standup-notes': { title: 'Tuesday standup — 2026-06-03', kind: 'meeting notes' },
  '2026-06-10-customer-call-finch': { title: 'Customer call — Finch Logistics — 2026-06-10', kind: 'meeting notes' },
  'finch-logistics-renewal': { title: 'Finch Logistics — renewal deal notes', kind: 'deal notes' },
  'finch-logistics': { title: 'Finch Logistics — customer profile', kind: 'customer profile' },
  'northstar-robotics': { title: 'Northstar Robotics — company overview', kind: 'company overview' },
  'onboarding-flow-v2': { title: 'Onboarding flow v2 — project notes', kind: 'project notes' },
  'pricing-model': { title: 'Pricing model', kind: 'pricing document' },
  'priya-nair': { title: 'Priya Nair', kind: 'person page' },
  'project-falcon': { title: 'Project Falcon — status', kind: 'project status' },
  'rohan-mehta': { title: 'Rohan Mehta', kind: 'person page' },
  'sara-kim': { title: 'Sara Kim', kind: 'person page' },
  'warehouse-routing-engine': { title: 'Warehouse routing engine — concept doc', kind: 'design doc' },
};

export interface RecordedAnswer {
  id: string;
  question: string;
  /** the answer text exactly as recorded, citation markers included */
  answer: string;
  /** citation number as it appears in the answer → document slug */
  cited: { n: number; slug: string }[];
  /** the eight passages retrieved for this answer, in rank order (document slugs; repeats are different passages) */
  retrieved: string[];
  /** where the automated pre-grade found the answer imprecise */
  note?: string;
}

export const answers: RecordedAnswer[] = [
  {
    id: 'q1',
    question: 'Who is the engineering lead at Northstar Robotics?',
    answer:
      'Priya Nair is the engineering lead at Northstar Robotics [1]. She joined in year 2 (~2023) from a larger robotics company and owns the routing engine, fleet coordinator, and firmware [1, 3].',
    cited: [
      { n: 1, slug: 'priya-nair' },
      { n: 3, slug: 'northstar-robotics' },
    ],
    retrieved: ['priya-nair', 'rohan-mehta', 'northstar-robotics', 'sara-kim', 'finch-logistics', 'northstar-robotics', 'project-falcon', 'warehouse-routing-engine'],
  },
  {
    id: 'q2',
    question: 'Who is the CEO and founder of Northstar Robotics?',
    answer: 'Rohan Mehta is the founder and CEO of Northstar Robotics [1][2].',
    cited: [
      { n: 1, slug: 'rohan-mehta' },
      { n: 2, slug: 'northstar-robotics' },
    ],
    retrieved: ['rohan-mehta', 'northstar-robotics', 'priya-nair', 'sara-kim', 'finch-logistics', 'northstar-robotics', 'pricing-model', 'warehouse-routing-engine'],
  },
  {
    id: 'q3',
    question: 'What discount did Finch Logistics ask for in their renewal negotiation?',
    answer:
      'Finch asked for a 12% discount on the per-robot fee if they commit to a 2-year term instead of renewing annually [1][3].',
    cited: [
      { n: 1, slug: 'finch-logistics-renewal' },
      { n: 3, slug: '2026-06-10-customer-call-finch' },
    ],
    retrieved: ['finch-logistics-renewal', 'finch-logistics', '2026-06-10-customer-call-finch', 'pricing-model', 'onboarding-flow-v2', '2026-06-03-standup-notes', 'project-falcon', 'northstar-robotics'],
  },
  {
    id: 'q4',
    question: 'What counter-offer did Rohan approve for the Finch Logistics renewal?',
    answer: 'Rohan approved a counter-offer of 8% for a 2-year term [1][2].',
    cited: [
      { n: 1, slug: 'finch-logistics-renewal' },
      { n: 2, slug: '2026-06-10-customer-call-finch' },
    ],
    retrieved: ['finch-logistics-renewal', '2026-06-10-customer-call-finch', 'finch-logistics', 'northstar-robotics', 'rohan-mehta', 'pricing-model', 'northstar-robotics', 'warehouse-routing-engine'],
    note: 'Leaves out that 8% was only the opening offer and that Finch had not replied yet. Both documents say so.',
  },
  {
    id: 'q5',
    question: 'What algorithm approach does the warehouse routing engine use to avoid robot collisions?',
    answer:
      'The routing engine treats the warehouse as a graph (aisles and junctions are nodes/edges) and uses a time-window reservation system: each robot gets a reserved time-window on every edge it plans to use, like an air traffic control system [1]. When a new job arrives, the planner attempts to find a path whose time-windows do not conflict with any already-reserved windows; if a conflict occurs, it either finds an alternate path or tells the robot to wait at a junction [1]. The current version (called Falcon) uses incremental replanning — only the robots whose paths would actually be affected by a new job get replanned, which allowed scaling past 15 robots [1][6].',
    cited: [
      { n: 1, slug: 'warehouse-routing-engine' },
      { n: 6, slug: 'project-falcon' },
    ],
    retrieved: ['warehouse-routing-engine', 'warehouse-routing-engine', 'northstar-robotics', 'onboarding-flow-v2', 'finch-logistics', 'project-falcon', '2026-06-03-standup-notes', 'northstar-robotics'],
  },
  {
    id: 'q6',
    question: 'What is Project Falcon and what is its current status?',
    answer:
      'Project Falcon is the incremental-replanning rework of the routing engine that replaced the old system, which could not handle more than ~15 robots [1]. Its current status is that it has been shipped to production and is running at Finch Logistics across all three sites, enabling their fleet to scale to 40 robots [1]. No one is actively working on the backlog items (global optimization and better shelf-movement handling) as efforts are focused elsewhere [1].',
    cited: [{ n: 1, slug: 'project-falcon' }],
    retrieved: ['project-falcon', 'northstar-robotics', '2026-06-10-customer-call-finch', 'northstar-robotics', 'rohan-mehta', 'finch-logistics', 'onboarding-flow-v2', 'finch-logistics-renewal'],
  },
  {
    id: 'q7',
    question: 'What was decided about the fleet API rate limiter in the June 3rd standup?',
    answer:
      'The per-warehouse rate limit was bumped to 350 requests per second, with a plan to ship that change within the week after some load testing, and no major architecture change was required (just a config bump) [1].',
    cited: [{ n: 1, slug: '2026-06-03-standup-notes' }],
    retrieved: ['2026-06-03-standup-notes', 'project-falcon', 'northstar-robotics', '2026-06-10-customer-call-finch', 'pricing-model', 'finch-logistics-renewal', 'finch-logistics', 'onboarding-flow-v2'],
    note: 'Says the limit “was bumped”. The notes record a decision to raise it that week after load testing, not a change already made.',
  },
  {
    id: 'q8',
    question: 'What pricing tiers does Northstar Robotics offer?',
    answer:
      'Northstar Robotics offers three pricing tiers: Starter (per-robot monthly fee, no platform fee, capped at 10 robots), Growth (per-robot fee with volume discount plus a flat monthly platform fee), and Scale (custom pricing for 30+ robots across multiple sites) [1].',
    cited: [{ n: 1, slug: 'pricing-model' }],
    retrieved: ['pricing-model', 'northstar-robotics', 'rohan-mehta', 'finch-logistics', 'northstar-robotics', 'sara-kim', 'priya-nair', 'finch-logistics-renewal'],
  },
  {
    id: 'q9',
    question: 'What problem is the onboarding flow v2 project trying to solve?',
    answer:
      "The onboarding flow v2 project is trying to solve the problem that getting a new warehouse live takes too much manual setup. Someone has to hand-draw the floor plan graph (the aisles/junctions thing from the routing engine) and manually place charging docks on a map. This took almost two weeks of back-and-forth for Finch's third warehouse, which is too slow for signing bigger 3PLs with more sites [1].",
    cited: [{ n: 1, slug: 'onboarding-flow-v2' }],
    retrieved: ['onboarding-flow-v2', 'northstar-robotics', 'project-falcon', 'northstar-robotics', 'rohan-mehta', 'warehouse-routing-engine', 'priya-nair', 'warehouse-routing-engine'],
  },
  {
    id: 'q10',
    question: 'Who leads sales at Northstar Robotics and which customer deal have they closed?',
    answer:
      "Sara Kim leads sales at Northstar Robotics [1]. She has personally closed most of the company's first 6 logo deals, including Finch Logistics, which was Northstar's first and biggest customer [1][2].",
    cited: [
      { n: 1, slug: 'sara-kim' },
      { n: 2, slug: 'northstar-robotics' },
    ],
    retrieved: ['sara-kim', 'northstar-robotics', 'rohan-mehta', 'finch-logistics', 'priya-nair', 'northstar-robotics', 'finch-logistics-renewal', 'project-falcon'],
  },
];

/** Current four-method ranking for q3, from eval/top8-baseline.txt. `answers` marks the two documents that hold the answer (eval/a17-qrels.json). */
export const currentTop8 = {
  question: 'What discount did Finch Logistics ask for in their renewal negotiation?',
  ranking: ['finch-logistics-renewal', 'finch-logistics', '2026-06-10-customer-call-finch', 'pricing-model', 'onboarding-flow-v2', 'project-falcon', 'northstar-robotics', 'rohan-mehta'],
  relevant: ['finch-logistics-renewal', '2026-06-10-customer-call-finch'],
} as const;

/** Splits an answer into text and citation pieces: "x [1][3]." → text "x ", cite [1], cite [3], text ".". */
export function answerPieces(text: string): ({ text: string } | { cite: number[] })[] {
  const out: ({ text: string } | { cite: number[] })[] = [];
  const re = /\[(\d+(?:\s*,\s*\d+)*)\]/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ text: text.slice(last, at) });
    out.push({ cite: m[1].split(',').map((n) => Number(n.trim())) });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

/** The passages retrieved but not cited, merged by document: "Northstar Robotics — company overview" ×2. */
export function uncited(a: RecordedAnswer): { title: string; count: number }[] {
  const citedAt = new Set(a.cited.map((c) => c.n));
  const counts = new Map<string, number>();
  a.retrieved.forEach((slug, i) => {
    if (citedAt.has(i + 1)) return;
    counts.set(slug, (counts.get(slug) ?? 0) + 1);
  });
  return [...counts].map(([slug, count]) => ({ title: corpus[slug]?.title ?? slug, count }));
}

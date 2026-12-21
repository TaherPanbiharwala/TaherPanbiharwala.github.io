/**
 * CompanyBrain evaluation figures, transcribed by hand from the public repository
 * https://github.com/TaherPanbiharwala/CompanyBrain at commit 4806c07 (2026-09-24). Each block names the file it
 * came from. Nothing here is computed on the site: if the repo's reports change, re-transcribe and update the commit.
 */

export const REPO = 'https://github.com/TaherPanbiharwala/CompanyBrain';
export const SOURCE_COMMIT = '4806c07';

/** README.md, "Evaluation: LongMemEval-S" — 500 questions, retrieval only, top 5 chunks, baseline settings. */
export const longMemEval = {
  questions: 500,
  headline: [
    {
      value: '91.46%',
      label: 'All required sessions found',
      note: 'Every session holding part of the answer was in the top five passages.',
      primary: true,
    },
    {
      value: '97.56%',
      label: 'At least one found',
      note: '487 of 500 questions had at least one required session in the top five.',
    },
    {
      value: '94.31%',
      label: 'Evidence found',
      note: 'The share of all required session evidence recovered in the top five.',
    },
    {
      value: '3.6 s',
      label: 'Median search time',
      note: '3.575 s median and 5.078 s at the 95th percentile, after the sessions were loaded.',
    },
  ],
  setup:
    'default search settings · top 5 passages · no reranking or query expansion · one permission-scoped workspace per question · embedding spend capped at $10',
} as const;

/**
 * eval/multihop-m7-latest.md — the immutable sweep run 2026-09-19T19-11-33-790Z-be63188-m7 (seed 42, 70/30 split).
 * Baseline profile, tuning split (1,579 questions), k = 8. The holdout gate result is from the same file.
 */
export const multiHop = {
  articles: 609,
  answerable: 2255,
  tuning: 1579,
  holdout: 676,
  headline: [
    {
      value: '38.76%',
      label: 'All evidence in the top 8',
      note: 'Every article the question needs was among the eight passages given to the answer step.',
      primary: true,
    },
    {
      value: '68.07%',
      label: 'Evidence found',
      note: 'The share of needed articles that made the top 8, with partial credit.',
    },
    {
      value: '84.29%',
      label: 'Reached the candidates',
      note: 'Needed articles that were somewhere in the 60 candidates, before ranking.',
    },
    {
      value: '1,579',
      label: 'Questions scored',
      note: 'The tuning part of the final run. The other 676 were held back for the test below.',
    },
  ],
  /** all-evidence recall@8 by number of articles the question needs (baseline, tuning split). */
  byHops: [
    { label: '2 articles', value: 59.1 },
    { label: '3 articles', value: 21.4 },
    { label: '4 articles', value: 5.5 },
  ],
  sweep: {
    configurations: 9,
    winner: 'the question classifier',
    winnerTuning: '39.01%',
    baselineTuning: '38.76%',
    holdoutLiftPoints: '0.44',
    fixed: 3,
    broken: 0,
  },
  /** graph-expansion-only profile, same run, tuning split. */
  graphOnly: '38.68%',
  /** docs/eval-rag.md — capping each document at two passages, measured on the full question set. */
  maxPerPage: { liftPoints: '3.3', fixed: 75, broken: 0 },
} as const;

/** eval/a17-report.md — scored 2026-07-30 on test/fixtures/a17-corpus (12 documents, 14 passages). */
export const handCheck = {
  documents: 12,
  passages: 14,
  hitAt1: 9,
  hitAt3: 10,
  headline: [
    {
      value: '10',
      label: 'Questions',
      note: 'Asked of the fictional company Northstar Robotics. Every answer is in the explorer above.',
    },
    {
      value: '0',
      label: 'Invented facts',
      note: 'No answer stated something the documents don’t say.',
      primary: true,
    },
    {
      value: '0',
      label: 'Wrong citations',
      note: 'Every citation points to a document that supports its claim.',
    },
    {
      value: '2',
      label: 'Imprecise answers',
      note: 'The rate-limit and counter-offer answers, both shown above with what they got wrong.',
    },
  ],
} as const;

/** HANDOVER.md, Milestone 10 verification: `bun run doctor` 110/110 against the hand-reviewed fixtures. */
export const securityChecks = 110;

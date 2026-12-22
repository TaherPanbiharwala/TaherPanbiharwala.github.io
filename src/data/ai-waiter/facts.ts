/**
 * Facts behind the AI Waiter microsite. Sources, all public:
 * - the Waiter-chatbot repo at commit d299be0 (Nov 5, 2025): code, menu.json, orders.json, README
 * - the project's Google Drive folder "Samsung Prism": the dataset file, the fine-tuned model folders and the
 *   evaluation sheet predictions_fast_with_all_metrics (199 test conversations), read in the browser on Dec 21, 2026
 * - the résumé PDF (17,000 dialogues, 31 scenarios, LLaMA 3.3 through Groq)
 * Every number on the page comes from here or from orders.ts / dialogue.ts / routes.ts.
 */

export const REPO = 'https://github.com/TaherPanbiharwala/Waiter-chatbot';
export const COMMIT = 'd299be0';
export const DRIVE = 'https://drive.google.com/drive/folders/1WTXjrST7-KWTxu8nUN0A-owtKpENCHNH?usp=sharing';

/** menu.json at d299be0 */
export const menu = {
  dishes: 145,
  priceMin: 85,
  priceMax: 780,
  categories: [
    { label: 'Main course', count: 43 },
    { label: 'Starters', count: 25 },
    { label: 'Asian rice & noodles', count: 19 },
    { label: 'Indian breads', count: 17 },
    { label: 'Soups', count: 16 },
    { label: 'Indian rice', count: 9 },
    { label: 'Pasta', count: 7 },
    { label: 'Salads', count: 5 },
    { label: 'Desserts', count: 4 },
  ],
};

/** Synthetic training data and the fine-tuned model (résumé, README, Drive folder listing). */
export const training = {
  conversations: '17,000',
  scenarios: 31,
  writer: 'LLaMA 3.3',
  datasetSize: '73.5 MB',
  base: 'Gemma-2-2B-IT',
  adapterSize: '79 MB',
  mergedSize: '4.33 GB',
};

/**
 * The 30 scenario types that appear in the evaluation sheet's 199 test conversations, grouped by stage of the meal.
 * The dataset has 31; the one missing from the sample isn't named anywhere public.
 */
export const scenarioFamilies = [
  {
    family: 'Arriving',
    scenarios: ['standard arrival', 'walk-in without a reservation', 'late arrival', 'group arrival', 'seating preference'],
  },
  {
    family: 'Ordering',
    scenarios: [
      'simple order',
      'dietary restrictions',
      'allergy',
      'heavy customisation',
      'indecisive guest',
      'question about ingredients',
      'dish out of stock',
      'ordering in stages',
      'comparing dishes',
      'changing topic mid-order',
    ],
  },
  {
    family: 'During the meal',
    scenarios: ['checking in', 'asking about a delay', 'more drinks', 'asking for condiments'],
  },
  {
    family: 'After the meal',
    scenarios: ['dessert and coffee', 'giving feedback', 'card declined', 'to-go box', 'splitting the bill'],
  },
  {
    family: 'Complaints',
    scenarios: ['service issue', 'spills and accidents', 'wrong order or food quality'],
  },
  {
    family: 'General questions',
    scenarios: ['facility and policy', 'lost and found', 'special occasions'],
  },
];

/** Scores as the README reports them (test set). */
export const reported = [
  {
    score: 'BLEU-4',
    value: '84.45',
    measures: 'How many of the output’s word sequences also appear in the reference, with a penalty for extra words.',
    here: 'The output holds the whole reference plus the prompt, and the reference is about 85% of the output’s length, so the score lands near 85.',
  },
  {
    score: 'chrF',
    value: '96.34',
    measures: 'Overlap of character sequences, weighted towards covering the reference rather than avoiding extra text.',
    here: 'The reference is covered completely and only the prompt is extra, so the score lands near 96.',
  },
  {
    score: 'ROUGE-1 / 2 / L F1',
    value: '≈ 0.93',
    measures: 'Overlap of single words, word pairs and the longest shared run of words.',
    here: 'All three come out the same (0.93) because the reference appears in the output in one unbroken piece.',
  },
  {
    score: 'BERTScore F1',
    value: '0.9277',
    measures: 'Similarity of meaning, word by word, using a language model’s embeddings.',
    here: 'High for the same reason: the reference’s own words are in the output.',
  },
  {
    score: 'Slot F1',
    value: '1.000',
    measures: 'Whether the structured record (party size, payment method and so on) matches the reference record.',
    here: 'The saved records are identical to the reference records in all 199 rows.',
  },
  {
    score: 'Exact match',
    value: '0.0',
    measures: 'Whether the output is exactly the reference.',
    here: 'Never, because the prompt sits in front of every output. It isn’t a sign of varied wording.',
  },
];

/** What the evaluation sheet shows, counted in the browser from its 199 rows. */
export const sheet = {
  rows: 199,
  scenarioTypes: 30,
  outputsWithReference: 199,
  recordsIdentical: 199,
  repeatedPrompts: 13,
  repeatedPromptRows: 42,
  avgOutputChars: '4,013',
  avgReferenceChars: '3,393',
  referenceShare: '85%',
  turnsMin: 8,
  turnsMax: 18,
  turnsMean: 12,
};

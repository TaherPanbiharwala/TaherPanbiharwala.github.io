/**
 * Plant Disease Detection results, transcribed by hand from the printed outputs of
 * https://github.com/TaherPanbiharwala/mobilenetv2-plantdoc-adaptation at commit 48f0892:
 *   BaselineModel.ipynb (zero-shot), PlantDiseaseDetection.ipynb (data, phases 1 and 2, test report).
 * Class names: the notebook prints per-class results by index only. The names below were rebuilt on 2026-12-21 by
 * taking each image's first label from the Hugging Face dataset agyaatcoder/PlantDoc (2,342 train + 236 test) and
 * sorting them the way the notebook does; the test count of every index matches the notebook's report.
 * Nothing here is computed from a model on this site.
 */

export const REPO = 'https://github.com/TaherPanbiharwala/mobilenetv2-plantdoc-adaptation';
export const SOURCE_COMMIT = '48f0892';
export const BASE_MODEL = 'linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification';
export const BASE_MODEL_URL = `https://huggingface.co/${BASE_MODEL}`;

/** Test set (236 PlantDoc photos), from the classification report. */
export const test = {
  photos: 236,
  correct: 114, // 0.4831 × 236
  accuracy: '48.31%',
  weightedF1: '47%',
  macroF1: '46%',
  weightedPrecision: '50%',
} as const;

/** Validation set (469 photos), from phase 2's last epoch. */
export const validation = { photos: 469, accuracy: '51.4%', weightedF1: '50.1%', phase1Accuracy: '40.7%' } as const;

/** Zero-shot: the PlantVillage model before any retraining, scored with keyword label matching. */
export const zeroShot = {
  plantVillage: '72.30%',
  plantVillagePhotos: 10878,
  plantDoc: '19.49%',
  relativeGain: '+148%', // (48.31 − 19.49) / 19.49
  modelCardAccuracy: '95.41%',
  neverCountable: 25, // bell pepper (17) + "Soyabean" (8) of the 236 test photos
  lenientClasses: 12,
} as const;

/** Plain-chip examples of the keyword matching (worked out from the notebook's clean_label rule). */
export const matchingExamples = [
  {
    plantdoc: 'Corn rust leaf',
    keywords: ['corn', 'rust'],
    result: 'match',
    detail: 'matches “Corn (maize), common rust” and nothing else',
  },
  {
    plantdoc: 'Bell_pepper leaf spot',
    keywords: ['bell', 'pepper'],
    result: 'never',
    detail: 'the PlantVillage name reads “pepper, bell”, and the comma keeps “pepper” from matching',
  },
  {
    plantdoc: 'Soyabean leaf',
    keywords: ['soyabean'],
    result: 'never',
    detail: 'PlantVillage spells it “soybean”',
  },
  {
    plantdoc: 'Tomato leaf (healthy)',
    keywords: ['tomato'],
    result: 'lenient',
    detail: 'any of nine tomato predictions counts as correct, diseases included',
  },
  {
    plantdoc: 'Tomato Early blight leaf',
    keywords: ['tomato', 'early', 'blight'],
    result: 'lenient',
    detail: 'potato early blight and tomato late blight also count as correct',
  },
] as const;

export const dataset = {
  plantDocPhotos: 2578,
  plantDocTrain: 2342,
  train: 1873,
  validation: 469,
  test: 236,
  classes: 28,
  plantVillageClasses: 38,
  splitSeed: 42,
} as const;

export interface ClassResult {
  /** readable name */
  name: string;
  /** PlantDoc's own label */
  plantdoc: string;
  train: number;
  test: number;
  /** test-set F1, precision, recall; null when the class has no test photos */
  f1: number | null;
  precision: number | null;
  recall: number | null;
}

/** In the notebook's index order (sorted PlantDoc labels). Train counts are whole PlantDoc training split (before the 80/20 cut). */
export const classes: ClassResult[] = [
  { name: 'Apple scab', plantdoc: 'Apple Scab Leaf', train: 83, test: 10, precision: 0.5, recall: 0.3, f1: 0.38 },
  { name: 'Apple (healthy)', plantdoc: 'Apple leaf', train: 82, test: 9, precision: 0.22, recall: 0.22, f1: 0.22 },
  { name: 'Apple rust', plantdoc: 'Apple rust leaf', train: 79, test: 10, precision: 0.36, recall: 0.5, f1: 0.42 },
  { name: 'Bell pepper (healthy)', plantdoc: 'Bell_pepper leaf', train: 53, test: 8, precision: 0.67, recall: 0.25, f1: 0.36 },
  { name: 'Bell pepper leaf spot', plantdoc: 'Bell_pepper leaf spot', train: 62, test: 9, precision: 0.38, recall: 0.33, f1: 0.35 },
  { name: 'Blueberry (healthy)', plantdoc: 'Blueberry leaf', train: 106, test: 11, precision: 0.4, recall: 0.55, f1: 0.46 },
  { name: 'Cherry (healthy)', plantdoc: 'Cherry leaf', train: 47, test: 10, precision: 0.67, recall: 0.2, f1: 0.31 },
  { name: 'Corn gray leaf spot', plantdoc: 'Corn Gray leaf spot', train: 64, test: 4, precision: 0.2, recall: 0.25, f1: 0.22 },
  { name: 'Corn leaf blight', plantdoc: 'Corn leaf blight', train: 180, test: 12, precision: 0.44, recall: 0.67, f1: 0.53 },
  { name: 'Corn rust', plantdoc: 'Corn rust leaf', train: 106, test: 10, precision: 0.83, recall: 1.0, f1: 0.91 },
  { name: 'Peach (healthy)', plantdoc: 'Peach leaf', train: 103, test: 9, precision: 0.43, recall: 0.33, f1: 0.38 },
  { name: 'Potato early blight', plantdoc: 'Potato leaf early blight', train: 109, test: 8, precision: 0.44, recall: 0.5, f1: 0.47 },
  { name: 'Potato late blight', plantdoc: 'Potato leaf late blight', train: 97, test: 8, precision: 0.4, recall: 0.25, f1: 0.31 },
  { name: 'Raspberry (healthy)', plantdoc: 'Raspberry leaf', train: 112, test: 7, precision: 0.5, recall: 0.86, f1: 0.63 },
  { name: 'Soybean (healthy)', plantdoc: 'Soyabean leaf', train: 57, test: 8, precision: 0.62, recall: 0.62, f1: 0.62 },
  { name: 'Squash powdery mildew', plantdoc: 'Squash Powdery mildew leaf', train: 124, test: 6, precision: 1.0, recall: 0.83, f1: 0.91 },
  { name: 'Strawberry (healthy)', plantdoc: 'Strawberry leaf', train: 88, test: 8, precision: 0.89, recall: 1.0, f1: 0.94 },
  { name: 'Tomato early blight', plantdoc: 'Tomato Early blight leaf', train: 79, test: 9, precision: 0.2, recall: 0.11, f1: 0.14 },
  { name: 'Tomato Septoria leaf spot', plantdoc: 'Tomato Septoria leaf spot', train: 140, test: 11, precision: 0.45, recall: 0.82, f1: 0.58 },
  { name: 'Tomato (healthy)', plantdoc: 'Tomato leaf', train: 55, test: 8, precision: 0.67, recall: 0.25, f1: 0.36 },
  { name: 'Tomato bacterial spot', plantdoc: 'Tomato leaf bacterial spot', train: 101, test: 9, precision: 0, recall: 0, f1: 0 },
  { name: 'Tomato late blight', plantdoc: 'Tomato leaf late blight', train: 101, test: 10, precision: 0.38, recall: 0.5, f1: 0.43 },
  { name: 'Tomato mosaic virus', plantdoc: 'Tomato leaf mosaic virus', train: 44, test: 10, precision: 0.29, recall: 0.2, f1: 0.24 },
  { name: 'Tomato yellow leaf curl virus', plantdoc: 'Tomato leaf yellow virus', train: 70, test: 6, precision: 0.67, recall: 0.33, f1: 0.44 },
  { name: 'Tomato leaf mould', plantdoc: 'Tomato mold leaf', train: 85, test: 6, precision: 0.27, recall: 0.5, f1: 0.35 },
  { name: 'Tomato spider mites', plantdoc: 'Tomato two spotted spider mites leaf', train: 2, test: 0, precision: null, recall: null, f1: null },
  { name: 'Grape (healthy)', plantdoc: 'grape leaf', train: 57, test: 12, precision: 0.77, recall: 0.83, f1: 0.8 },
  { name: 'Grape black rot', plantdoc: 'grape leaf black rot', train: 56, test: 8, precision: 0.83, recall: 0.62, f1: 0.71 },
];

/** Parameter counts: total and phase-2 trainable from the notebook; head computed from its layer sizes. */
export const params = {
  total: 3257820,
  head: 1033948, // 1280×640+640 + 640×320+320 + 320×28+28
  backbone: 2223872, // total − head
  phase1Trainable: 1033948,
  phase2Trainable: 2560028,
} as const;

/** Epoch logs printed by the notebook (accuracy and weighted F1 as fractions). */
export interface Epoch {
  phase: 1 | 2;
  trainLoss: number;
  trainAcc: number;
  valAcc: number;
  valF1: number;
}
const p1: [number, number, number, number][] = [
  [3.3642, 0.0838, 0.209, 0.1783],
  [2.6203, 0.2483, 0.307, 0.2704],
  [2.2948, 0.3246, 0.3369, 0.321],
  [2.1497, 0.3561, 0.3881, 0.35],
  [2.0487, 0.3897, 0.3987, 0.3676],
  [1.9289, 0.4212, 0.3923, 0.3617],
  [1.8913, 0.4335, 0.3923, 0.3638],
  [1.8451, 0.4431, 0.4051, 0.3808],
  [1.8125, 0.4565, 0.4051, 0.3782],
  [1.7812, 0.456, 0.4072, 0.3795],
];
const p2: [number, number, number, number][] = [
  [2.1211, 0.3668, 0.4179, 0.4055],
  [1.8546, 0.4346, 0.4072, 0.3957],
  [1.7007, 0.4848, 0.4286, 0.4029],
  [1.5794, 0.5067, 0.4542, 0.4289],
  [1.4559, 0.5478, 0.4435, 0.4263],
  [1.3892, 0.5782, 0.4542, 0.4461],
  [1.3016, 0.607, 0.4542, 0.4503],
  [1.2199, 0.6289, 0.4371, 0.4189],
  [1.1475, 0.6476, 0.4648, 0.4529],
  [1.1093, 0.6583, 0.484, 0.4701],
  [1.0772, 0.6797, 0.4563, 0.4409],
  [1.0112, 0.6871, 0.4861, 0.4744],
  [0.9726, 0.7053, 0.4584, 0.463],
  [0.9695, 0.7069, 0.4392, 0.4277],
  [0.9193, 0.732, 0.484, 0.4712],
  [0.9304, 0.709, 0.4776, 0.4782],
  [0.9267, 0.7176, 0.4883, 0.4807],
  [0.8945, 0.7298, 0.4648, 0.4627],
  [0.9181, 0.7245, 0.4925, 0.4841],
  [0.9074, 0.7218, 0.5139, 0.5014],
];
export const epochs: Epoch[] = [
  ...p1.map(([trainLoss, trainAcc, valAcc, valF1]) => ({ phase: 1 as const, trainLoss, trainAcc, valAcc, valF1 })),
  ...p2.map(([trainLoss, trainAcc, valAcc, valF1]) => ({ phase: 2 as const, trainLoss, trainAcc, valAcc, valF1 })),
];

/** The four lab/field photo pairs on the page (see src/assets/plant-disease/SOURCES.md). `cls` indexes `classes`. */
export const photoPairs = [
  { id: 'squash-powdery-mildew', label: 'Squash powdery mildew', cls: 15 },
  { id: 'apple-scab', label: 'Apple scab', cls: 0 },
  { id: 'potato-late-blight', label: 'Potato late blight', cls: 12 },
  { id: 'tomato-early-blight', label: 'Tomato early blight', cls: 17 },
] as const;

/**
 * Facts behind the Deepfake Detection page. Sources, all public:
 * - deepfake_detection.ipynb in https://github.com/TaherPanbiharwala/Deepfake-Detection at commit a9942d8: the network,
 *   the settings and the printed log of its one training run (25 June 2024, Apple M1 with 8 GB)
 * - the Dataset/ folder of that repo, counted from its file list
 * - Le et al., "OpenForensics" (ICCV 2021, arXiv:2107.14480): how the fakes were made, and the study with 200 people
 * - Afchar et al., "MesoNet" (2018, arXiv:1809.00888): the network, and why it works at a middle scale
 * Patch sizes and parameter counts are worked out below from the notebook's layers. Nothing was run again for this page.
 */

export const REPO = 'https://github.com/TaherPanbiharwala/Deepfake-Detection';
export const SOURCE_COMMIT = 'a9942d8';
export const KAGGLE = 'https://www.kaggle.com/datasets/manjilkarki/deepfake-and-real-images';
export const OPENFORENSICS = 'https://arxiv.org/abs/2107.14480';
export const MESONET = 'https://arxiv.org/abs/1809.00888';
export const TUTORIAL = 'https://github.com/kiteco/python-youtube-code/tree/master/Deepfake-detection';

export const count = (v: number): string => v.toLocaleString('en-US');
export const pct = (fraction: number): string => `${(fraction * 100).toFixed(1)}%`;

/* ---------- the network ---------- */

/** Photos go in as INPUT × INPUT pixels with three colour channels. */
export const INPUT = 256;

/** The notebook's four blocks: a convolution, batch normalisation, then max pooling. */
const LAYERS = [
  { kernel: 3, maps: 8, pool: 2 },
  { kernel: 5, maps: 8, pool: 2 },
  { kernel: 5, maps: 16, pool: 2 },
  { kernel: 5, maps: 16, pool: 4 },
];
const HIDDEN_UNITS = 16;

export interface Block {
  n: number;
  /** the block's output is a grid of cells × cells, once per feature map */
  cells: number;
  maps: number;
  /** side, in pixels, of the square of the photo that one output cell is computed from (its receptive field) */
  patch: number;
  /** trainable parameters: filters and biases, plus batch normalisation's scale and shift */
  params: number;
}

export const blocks: Block[] = [];
{
  let cells = INPUT;
  let channels = 3;
  let patch = 1;
  let step = 1; // distance in pixels between neighbouring cells
  for (const { kernel, maps, pool } of LAYERS) {
    patch += (kernel - 1) * step + (pool - 1) * step;
    step *= pool;
    cells /= pool;
    blocks.push({
      n: blocks.length + 1,
      cells,
      maps,
      patch,
      params: kernel * kernel * channels * maps + maps + 2 * maps,
    });
    channels = maps;
  }
}

const last = blocks[blocks.length - 1];
/** Numbers handed from the last block to the hidden layer. */
export const features = last.cells * last.cells * last.maps;
export const hidden = { units: HIDDEN_UNITS, params: features * HIDDEN_UNITS + HIDDEN_UNITS };
export const output = { params: HIDDEN_UNITS + 1 };
export const totalParams = blocks.reduce((sum, b) => sum + b.params, 0) + hidden.params + output.params;
// The MesoNet paper gives 27,977 trainable parameters for Meso-4. A different total means a layer above is wrong.
if (totalParams !== 27977)
  throw new Error(`Meso-4 should have 27,977 trainable parameters, not ${totalParams}`);

/* ---------- the images ---------- */

/**
 * The repo's folders hold half real and half fake faces. The notebook put an 80/20 split on both folders, then trained on
 * the 80% of one and validated on the 20% of the other ("Found 19202 images", "Found 2200 images").
 */
export const dataset = {
  train: { folder: 24002, used: 19202 },
  validation: { folder: 11002, used: 2200 },
} as const;
export const unused = {
  train: dataset.train.folder - dataset.train.used,
  validation: dataset.validation.folder - dataset.validation.used,
};
export const unusedTotal = unused.train + unused.validation;

/** How often people told real heads from fake ones, in percent (OpenForensics, section 5; guessing scores 50). */
export const humanStudy = {
  people: 200,
  results: [
    { label: 'DeeperForensics', value: 82.9 },
    { label: 'FaceForensics++', value: 82.0 },
    { label: 'DFDC', value: 72.0 },
    { label: 'Celeb-DF', value: 68.7 },
    { label: 'OpenForensics', value: 59.7, note: 'where my images come from' },
  ],
};
export const humanScore = humanStudy.results[humanStudy.results.length - 1].value;

/* ---------- the training run ---------- */

export const run = {
  date: '25 June 2024',
  computer: 'MacBook Air',
  chip: 'M1, 8 GB',
  batch: 4,
  learningRate: '0.0001',
  maxEpochs: 50,
  /** epochs without a new lowest validation loss before training stops */
  patience: 5,
  /** the 32 epoch times in the log, added up */
  seconds: 5451,
} as const;
export const duration = `${Math.floor(run.seconds / 3600)} h ${Math.round((run.seconds % 3600) / 60)} min`;

/** Training loss, training accuracy, validation loss, validation accuracy: one row per epoch, as printed. */
const LOG: [number, number, number, number][] = [
  [0.6359, 0.6763, 0.4871, 0.7955],
  [0.4969, 0.7557, 0.4526, 0.8059],
  [0.4668, 0.7735, 0.3943, 0.8573],
  [0.4439, 0.785, 0.4119, 0.8355],
  [0.421, 0.8011, 0.4068, 0.8414],
  [0.395, 0.8198, 0.368, 0.86],
  [0.3694, 0.8329, 0.3958, 0.8068],
  [0.3427, 0.8473, 0.5156, 0.7164],
  [0.3199, 0.8606, 0.3388, 0.8568],
  [0.307, 0.867, 0.2802, 0.895],
  [0.2841, 0.877, 0.3245, 0.8564],
  [0.2724, 0.884, 0.3157, 0.8518],
  [0.2589, 0.8925, 0.2411, 0.9218],
  [0.2426, 0.8994, 0.2452, 0.9127],
  [0.2343, 0.9055, 0.2481, 0.9014],
  [0.2221, 0.9083, 0.2466, 0.9091],
  [0.2143, 0.9123, 0.2125, 0.9191],
  [0.2043, 0.9166, 0.2361, 0.9018],
  [0.1973, 0.9189, 0.1946, 0.9277],
  [0.1905, 0.9218, 0.2174, 0.9064],
  [0.1839, 0.9249, 0.1879, 0.9318],
  [0.1774, 0.9263, 0.2298, 0.9005],
  [0.1732, 0.9304, 0.1898, 0.9345],
  [0.1639, 0.9363, 0.1761, 0.9327],
  [0.1631, 0.9362, 0.1979, 0.9255],
  [0.1599, 0.9365, 0.1994, 0.9195],
  [0.156, 0.9368, 0.1641, 0.9373],
  [0.1537, 0.9391, 0.2045, 0.9141],
  [0.15, 0.9404, 0.2019, 0.9191],
  [0.1469, 0.9422, 0.2129, 0.9145],
  [0.1452, 0.9426, 0.1672, 0.9445],
  [0.1431, 0.9443, 0.2442, 0.8982],
];

export interface Epoch {
  n: number;
  trainLoss: number;
  trainAcc: number;
  valLoss: number;
  valAcc: number;
  /** validation faces labelled correctly, of dataset.validation.used */
  right: number;
}
export const epochs: Epoch[] = LOG.map(([trainLoss, trainAcc, valLoss, valAcc], i) => ({
  n: i + 1,
  trainLoss,
  trainAcc,
  valLoss,
  valAcc,
  right: Math.round(valAcc * dataset.validation.used),
}));
export const lastEpoch = epochs[epochs.length - 1];

/** The epoch the notebook saved to disk: the one with the lowest validation loss. */
export const saved = epochs.reduce((best, e) => (e.valLoss < best.valLoss ? e : best));
if (lastEpoch.n - saved.n !== run.patience)
  throw new Error('The run should stop five epochs after its lowest validation loss');

/** The notebook's last cell: model.evaluate() on the validation faces, with the weights left after the last epoch. */
export const final = {
  right: 1958,
  faces: dataset.validation.used,
  accuracy: pct(1958 / dataset.validation.used),
};

/* ---------- lists ---------- */

/** Six uses, from the presentation's "Business use cases" slides. */
export const uses = [
  { where: 'Social media', what: 'flag manipulated photos and videos' },
  { where: 'Banks', what: 'check the face when someone proves who they are' },
  { where: 'Newsrooms', what: 'check a picture before publishing it' },
  { where: 'Police and courts', what: 'check photos and video used as evidence' },
  { where: 'Film and music', what: 'protect a performer’s likeness' },
  { where: 'Governments and companies', what: 'add a check to their security' },
];

/** The first four follow from gaps in the run; the last two are from the presentation's "Future enhancements" slide. */
export const next = [
  {
    title: 'A real test',
    text: `${count(unused.validation)} images in the repo’s validation folder were never used. Scoring those would give a proper test result.`,
  },
  {
    title: 'Score the saved version',
    text: `The notebook saved the network from epoch ${saved.n}, where the validation loss was lowest, but scored the one from epoch ${lastEpoch.n}. The saved one should do the final check.`,
  },
  {
    title: 'Both kinds of mistake',
    text: 'Count real faces called fake and fakes called real separately. For an identity check, the two cost very different things.',
  },
  {
    title: 'Other kinds of fakes',
    text: 'Every fake here was made the same way. Detectors often fail on fakes made by a method they haven’t seen, so that needs its own test.',
  },
  {
    title: 'Video and sound',
    text: 'Combine what is seen, said and written over time, instead of judging one photo.',
  },
  {
    title: 'Newer networks, harder fakes',
    text: 'Try transformers and graph networks, and train on examples made to fool the detector.',
  },
];

export const credits = [
  { what: 'Network', who: 'MesoNet, Afchar et al., 2018', href: MESONET, note: 'the design of Meso-4' },
  {
    what: 'Starting code',
    who: 'Kite’s MesoNet tutorial',
    href: TUTORIAL,
    note: 'the network’s definition in Keras · MIT licence',
  },
  {
    what: 'Images',
    who: 'deepfake and real images, Manjil Karki',
    href: KAGGLE,
    note: 'the 256 × 256 face crops, on Kaggle',
  },
  {
    what: 'Their source',
    who: 'OpenForensics, Le et al., 2021',
    href: OPENFORENSICS,
    note: 'the original photos and fakes, and the study with 200 people',
  },
];

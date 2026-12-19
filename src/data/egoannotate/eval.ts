/**
 * EgoAnnotate evaluation results, transcribed from the "Model eval for hand" and "Model eval for caption" slides
 * of the EgoAnnotate deck (Nov 2026). These numbers are not in any public file yet, so they live here, with the
 * caveats the deck itself attaches to them.
 */

export const handEval = {
  frames: 1012,
  hands: 1956,
  minutes: '60–70',
  weighting: 'duration-weighted',
  headline: [
    {
      value: '87.2%',
      label: 'Correct hand and side',
      note: 'The hand was detected in the right place and correctly labelled left or right.',
      primary: true,
    },
    {
      value: '90.4%',
      label: 'Hands detected',
      note: 'MediaPipe detected the hand, regardless of its left/right label.',
    },
    {
      value: '96.4%',
      label: 'Correct left/right label',
      note: 'For comparison, guessing from the hand’s position in the image achieved 86.9%.',
    },
    {
      value: '0',
      label: 'False detections',
      note: 'No hands were detected on non-hands or other people, or detected twice.',
    },
  ],
  breakdown: [
    { label: 'OK', value: 72 },
    { label: 'Poor skeleton', value: 16 },
    { label: 'Wrong side', value: 3 },
    { label: 'Missed', value: 9 },
  ],
} as const;

export const captionEval = {
  events: 179,
  of: 248,
  caveat:
    'Preliminary: one annotator grading the published captions. The re-label check and the model comparison haven’t run yet.',
  headline: [
    {
      value: '97.8%',
      label: 'Main caption correct',
      note: 'The caption described the main action and object correctly.',
      primary: true,
    },
    { value: '0%', label: 'Completely wrong', note: 'No caption was completely wrong.' },
    {
      value: '95.4%',
      label: 'All details correct',
      note: 'The action, tool, and recorded details for both hands were all correct.',
    },
    {
      value: '1.9%',
      label: 'Invented details',
      note: 'The caption described something not shown in the clip.',
    },
  ],
  fields: [
    { label: 'Verb', value: 99.7 },
    { label: 'Object', value: 97.8 },
    { label: 'Target', value: 99.6 },
    { label: 'Contact type', value: 99.7 },
    { label: 'Tool in use', value: 100 },
    { label: 'Action label', value: 100 },
    { label: 'Hand visible*', value: 99.7 },
    { label: 'Tool category*', value: 98.7 },
  ],
  blindNote: '* Checked against my blind answers, with no grading involved.',
} as const;

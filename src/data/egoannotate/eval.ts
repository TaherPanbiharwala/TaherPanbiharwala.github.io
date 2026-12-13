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
      label: 'Right place, right side',
      note: 'The box labelled with that side sits on the hand · 95% CI 81.9–93.6%',
      primary: true,
    },
    {
      value: '90.4%',
      label: 'Hand found',
      note: 'Any MediaPipe box on the hand, whichever side it was named',
    },
    {
      value: '96.4%',
      label: 'Left and right correct',
      note: 'Guessing the side from the image half gets 86.9%',
    },
    {
      value: '0',
      label: 'False hands',
      note: 'No skeleton on a non-hand, on someone else’s hand, or twice on one hand',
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
      label: 'Caption correct',
      note: 'Right main action and main object · 95% CI 94.6–100%',
      primary: true,
    },
    { value: '0%', label: 'Caption wrong', note: 'Every event at least partly right; 2.2% partly' },
    {
      value: '95.4%',
      label: 'Every field right',
      note: 'Both hands’ verb, object, target, contact, plus tool and action label',
    },
    {
      value: '1.9%',
      label: 'Hallucination',
      note: 'Something described that isn’t in the clip; omissions: 0%',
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

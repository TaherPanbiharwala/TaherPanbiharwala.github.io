/**
 * One conversation from the test set: sheet row 37 (the 36th conversation) of predictions_fast_with_all_metrics in the
 * project's Drive folder (its reference conversation and reference record). It was written by LLaMA 3.3, like the
 * rest of the dataset, so the dollar amount is the model's own; the app's menu is priced in rupees.
 */

export const example = {
  scenario: 'splitting the bill',
  spec: [
    { k: 'scenario', v: 'after the meal · splitting the bill' },
    { k: 'party size', v: '2' },
    { k: 'reservation', v: 'no' },
    { k: 'tone', v: 'neutral' },
    { k: 'length', v: '8–12 turns' },
    { k: 'details to pin down', v: 'how to split · payment method · tip' },
  ],
  turns: [
    { who: 'waiter', text: 'Hi, how was everything? Can I, uh, get you anything else?' },
    { who: 'guest', text: 'Yeah, everything was great, thanks. We’re all set.' },
    { who: 'waiter', text: 'Awesome, I’m glad to hear that. So, can I, ah, bring you the check?' },
    { who: 'guest', text: 'Yes, please. And, um, can we split the bill?' },
    { who: 'waiter', text: 'Absolutely, no problem at all. Would you like to, uh, split it evenly or...?' },
    { who: 'guest', text: 'We’ll just split it down the middle, please.' },
    {
      who: 'waiter',
      text: 'Okay, got it. So, I’ll just, ah, go ahead and split the bill for you. That’ll be, let me see... (pause)...$50 each.',
    },
    { who: 'guest', text: 'That sounds right. Here you go. (pause) Keep the change.' },
    { who: 'waiter', text: 'Thank you so much! You have a great day, and, uh, come back soon!' },
    { who: 'guest', text: 'You too, thanks!' },
  ],
  record: [
    { k: 'how to split', v: 'evenly' },
    { k: 'payment method', v: 'cash' },
    { k: 'tip', v: 'included' },
  ],
};

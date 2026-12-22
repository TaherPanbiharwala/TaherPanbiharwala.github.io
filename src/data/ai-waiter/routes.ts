/**
 * Route tracer and hero replay. Worked through by hand from the code at Waiter-chatbot d299be0 (nodes/router.py,
 * graph.py, nodes/ordering.py, nodes/payment.py, main.py), not recorded from a running app. Reply text follows the
 * code's reply templates word for word, minus emoji and Markdown asterisks; prices print with ".0" because the menu
 * search returns them as decimals. Lines the model may add on top (when the waiter LLM is switched on) are left out.
 * The tracer's menu list is illustrative: the real five come from a vector search, so these are dishes that pass
 * the same filters.
 */
import { heroOrder, orderId, tracerOrder } from './orders';

export interface Route {
  id: string;
  says: string;
  context: string;
  intent: string;
  decidedBy: 'rule' | 'model';
  why: string;
  manager: string | null;
  worker: string | null;
  does: string;
  reply: string[];
}

const tid = orderId(tracerOrder);

export const routes: Route[] = [
  {
    id: 'menu',
    says: 'show me veg starters',
    context: 'A new table. Nothing in the cart yet.',
    intent: 'See the menu',
    decidedBy: 'rule',
    why: 'The word “starters” always means a menu lookup, whatever the model said. “veg” and “starters” also become search filters.',
    manager: 'Ordering manager',
    worker: 'Menu lookup',
    does: 'Searches the menu, keeps vegetarian starters and shows the first five.',
    reply: [
      'Here are some options:',
      '- Paneer 65 (₹360.0)',
      '- Mushroom 65 (₹335.0)',
      '- Gobi 65 (₹320.0)',
      '- Malai Basil Broccoli (₹385.0)',
      '- Mushroom Cheese Kebab (₹360.0)',
      'Tell me the numbers (e.g., ‘1 and 3’), or say ‘add 2 Garlic Bread’.',
    ],
  },
  {
    id: 'take',
    says: 'add 2 chicken tikka',
    context: 'Five veg starters are on screen. None of them matches, so the menu search finds Chicken Tikka by name.',
    intent: 'Add or remove dishes',
    decidedBy: 'model',
    why: 'No fixed rule covers “add”, so the model’s label stands.',
    manager: 'Ordering manager',
    worker: 'Take order',
    does: 'The model lists each dish, quantity and add-or-remove. Each dish is matched to the menu, then priced from it.',
    reply: ['Added: 2 x Chicken Tikka.', '2 x Chicken Tikka (₹425.0) — Total: ₹850.0', 'Shall I place the order? (yes/no)'],
  },
  {
    id: 'confirm',
    says: 'yes',
    context: 'The cart holds 2 Chicken Tikka and the waiter has just asked to confirm.',
    intent: 'Yes, place it',
    decidedBy: 'rule',
    why: '“yes” is on a fixed word list. The waiter is waiting for a confirmation, so it means confirm, not pay.',
    manager: 'Ordering manager',
    worker: 'Confirm order',
    does: 'Writes the order to the kitchen file, keeps it for the bill and empties the cart.',
    reply: [
      `Order placed! Total: ₹${tracerOrder.total}. Your order id ends with ...${tid}.`,
      'Would you like to see the bill, split it, or pay now?',
    ],
  },
  {
    id: 'split',
    says: 'split it between 3',
    context: 'The order has been placed.',
    intent: 'Split the bill',
    decidedBy: 'rule',
    why: 'The word “split” always means the split-bill step. The 3 is read as the number of people.',
    manager: 'Payment manager',
    worker: 'Split bill',
    does: 'Divides the placed order’s total into equal shares.',
    reply: [
      `Split between 3 people → each pays ₹${(Math.round((tracerOrder.total / 3) * 100) / 100).toFixed(2)} (total ₹${tracerOrder.total}.0).`,
      'Ready to pay now?',
    ],
  },
  {
    id: 'pay',
    says: 'pay now',
    context: 'The bill has been split.',
    intent: 'Pay',
    decidedBy: 'rule',
    why: 'The word “pay” always means payment.',
    manager: 'Payment manager',
    worker: 'Payment',
    does: 'A stand-in payment gateway that always succeeds, then a link to a feedback form.',
    reply: [
      `Payment successful for ₹${tracerOrder.total}.0.`,
      'Would you like to leave feedback? You can fill the form here:',
      '(a link to a feedback form)',
    ],
  },
  {
    id: 'exit',
    says: 'bye',
    context: 'Any point in the conversation.',
    intent: 'Leave',
    decidedBy: 'rule',
    why: 'Exit words (“bye”, “quit”, “exit”, “goodbye”) end the turn before any manager runs.',
    manager: null,
    worker: null,
    does: 'No worker runs. The chat endpoint sends back the last thing the waiter said.',
    reply: ['(no new reply)'],
  },
];

/** The ten labels the router's model can return, in plain words. */
export const intents = [
  { intent: 'See the menu', example: '“what mains do you have?”', step: 'Ordering · menu lookup' },
  { intent: 'More options', example: '“show me more”', step: 'Ordering · menu lookup, next page' },
  { intent: 'Add or remove dishes', example: '“add 2 garlic naan”', step: 'Ordering · take order' },
  { intent: 'Yes, place it', example: '“yes”', step: 'Ordering · confirm order' },
  { intent: 'No, change it', example: '“no”', step: 'Ordering · confirm order (back to editing)' },
  { intent: 'Show the bill', example: '“can I get the bill?”', step: 'Payment · bill' },
  { intent: 'Split the bill', example: '“split it 3 ways”', step: 'Payment · split bill' },
  { intent: 'Pay', example: '“pay now”', step: 'Payment · payment' },
  { intent: 'Give feedback', example: '“I’d like to leave a review”', step: 'Payment · feedback' },
  { intent: 'Small talk', example: '“hi there”', step: 'No worker: the turn ends' },
];

/** Hero replay: an order and its confirmation, ending in the last order the app logged. */
const hid = orderId(heroOrder);
const [a, b] = heroOrder.items;
export const heroChat = [
  { who: 'guest', text: `${a.qty} gosht roganjosh and ${b.qty} hot basil chicken krapow please` },
  {
    who: 'waiter',
    text: [
      `Added: ${a.qty} x ${a.name}, ${b.qty} x ${b.name}.`,
      `${a.qty} x ${a.name} (₹${a.price}.0); ${b.qty} x ${b.name} (₹${b.price}.0) — Total: ₹${heroOrder.total}.0`,
      'Shall I place the order? (yes/no)',
    ],
  },
  { who: 'guest', text: 'yes' },
  {
    who: 'waiter',
    text: [
      `Order placed! Total: ₹${heroOrder.total}. Your order id ends with ...${hid}.`,
      'Would you like to see the bill, split it, or pay now?',
    ],
  },
] as const;

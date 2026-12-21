/**
 * Every order in orders.json at Waiter-chatbot d299be0: the file the app writes in place of a real kitchen system.
 * These are test orders I placed while building (session "cli" = the command line, "streamlit…" = the web app).
 * Each line was checked against menu.json: every dish is on the menu at that price, and every total adds up.
 * ts is the Unix time the order was placed; the app's order id is ts % 10000.
 */

export interface OrderLine {
  name: string;
  qty: number;
  price: number;
}
export interface Order {
  ts: number;
  channel: 'cli' | 'streamlit';
  items: OrderLine[];
  total: number;
}

export const orders: Order[] = [
  { ts: 1759097443, channel: 'cli', items: [{ name: 'Schezwan Wok Tossed Veg Dry', qty: 1, price: 320 }, { name: 'Paneer 65', qty: 1, price: 360 }], total: 680 },
  { ts: 1759097467, channel: 'cli', items: [{ name: 'Oreo Basque Cheesecake', qty: 1, price: 385 }], total: 385 },
  { ts: 1759099904, channel: 'cli', items: [{ name: 'Mushroom 65', qty: 1, price: 335 }, { name: 'Chicken 65 Boneless', qty: 1, price: 365 }], total: 700 },
  { ts: 1759100440, channel: 'cli', items: [{ name: 'Mushroom 65', qty: 1, price: 335 }, { name: 'Chicken 65 Boneless', qty: 1, price: 365 }], total: 700 },
  { ts: 1759105471, channel: 'cli', items: [{ name: 'Meen Vattichathu', qty: 1, price: 490 }, { name: 'Idiyappam (3 pcs)', qty: 3, price: 165 }], total: 985 },
  { ts: 1759105586, channel: 'cli', items: [{ name: 'Yera Manga Kuzhambu', qty: 1, price: 490 }, { name: 'XO Prawns', qty: 3, price: 555 }], total: 2155 },
  { ts: 1759109711, channel: 'cli', items: [{ name: 'Garlic Naan', qty: 6, price: 85 }, { name: 'Butter Chicken Kulcha', qty: 2, price: 195 }], total: 900 },
  { ts: 1759109983, channel: 'cli', items: [{ name: 'Garlic Naan', qty: 3, price: 85 }], total: 255 },
  { ts: 1759110976, channel: 'cli', items: [{ name: 'Garlic Naan', qty: 3, price: 85 }, { name: 'Butter Chicken Kulcha', qty: 1, price: 195 }], total: 450 },
  { ts: 1759118879, channel: 'cli', items: [{ name: 'Chicken Tikka', qty: 2, price: 425 }], total: 850 },
  { ts: 1759119163, channel: 'cli', items: [{ name: 'Chicken Tikka', qty: 2, price: 425 }], total: 850 },
  { ts: 1759119503, channel: 'cli', items: [{ name: 'Chicken Tikka', qty: 1, price: 425 }], total: 425 },
  { ts: 1759119845, channel: 'cli', items: [{ name: 'Garlic Naan', qty: 3, price: 85 }, { name: 'Chicken Tikka', qty: 1, price: 425 }], total: 680 },
  { ts: 1759119935, channel: 'cli', items: [{ name: 'Idiyappam (3 pcs)', qty: 1, price: 165 }], total: 165 },
  { ts: 1759121274, channel: 'cli', items: [{ name: 'Steamed Ponni Rice', qty: 1, price: 100 }, { name: 'Dal Tadka', qty: 1, price: 295 }], total: 395 },
  { ts: 1759122531, channel: 'cli', items: [{ name: 'Chicken Tikka', qty: 2, price: 425 }], total: 850 },
  { ts: 1759126545, channel: 'cli', items: [{ name: 'Chicken Tikka', qty: 2, price: 425 }], total: 850 },
  { ts: 1759156585, channel: 'streamlit', items: [{ name: 'Chicken Tikka', qty: 2, price: 425 }], total: 850 },
  { ts: 1759357612, channel: 'cli', items: [{ name: 'Gobi 65', qty: 1, price: 320 }, { name: 'Paneer 65', qty: 3, price: 360 }], total: 1400 },
  { ts: 1759373916, channel: 'streamlit', items: [{ name: 'Burnt Garlic Veg Fried Rice', qty: 1, price: 260 }, { name: 'Schezwan Wok Fried Rice Veg', qty: 1, price: 260 }, { name: 'Street Veg Hakka Noodles', qty: 1, price: 275 }, { name: 'Garlic Naan', qty: 13, price: 85 }, { name: 'Chicken Tikka', qty: 1, price: 425 }], total: 2325 },
  { ts: 1759374826, channel: 'streamlit', items: [{ name: 'Butter Naan', qty: 1, price: 85 }], total: 85 },
  { ts: 1759377537, channel: 'streamlit', items: [{ name: 'Garlic Naan', qty: 3, price: 85 }], total: 255 },
  { ts: 1759378434, channel: 'streamlit', items: [{ name: 'Spaghetti Alfredo', qty: 1, price: 320 }], total: 320 },
  { ts: 1762350812, channel: 'streamlit', items: [{ name: 'Garlic Naan', qty: 3, price: 85 }], total: 255 },
  { ts: 1762356097, channel: 'streamlit', items: [{ name: 'Chicken Tikka', qty: 1, price: 425 }], total: 425 },
  { ts: 1762356465, channel: 'streamlit', items: [{ name: 'Street Hakka Noodles Chicken', qty: 1, price: 325 }], total: 325 },
  { ts: 1762374176, channel: 'streamlit', items: [{ name: 'Chicken Tikka', qty: 2, price: 425 }], total: 850 },
  { ts: 1762374204, channel: 'streamlit', items: [{ name: 'Chicken 65 Boneless', qty: 1, price: 365 }], total: 365 },
  { ts: 1762375319, channel: 'streamlit', items: [{ name: 'Paneer 65', qty: 2, price: 360 }], total: 720 },
  { ts: 1762375700, channel: 'streamlit', items: [{ name: 'Gosht Roganjosh', qty: 1, price: 490 }, { name: 'Hot Basil Chicken Krapow', qty: 1, price: 450 }], total: 940 },
];

/** The app's order id: the last four digits of the Unix time (utils/pos.py). */
export const orderId = (o: Order): string => String(o.ts % 10000);

/** Dates in UTC, the time zone the timestamps are in. */
export const orderDate = (o: Order): string =>
  new Date(o.ts * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const rupees = (v: number): string => `₹${v.toLocaleString('en-IN')}`;

/** The last order in the file: shown as the kitchen ticket in the hero. */
export const heroOrder = orders[orders.length - 1];
/** A real 2 × Chicken Tikka order (the most common order in the file), used by the route tracer. */
export const tracerOrder = orders.find((o) => o.ts === 1762374176)!;

const portions = new Map<string, number>();
for (const o of orders) for (const l of o.items) portions.set(l.name, (portions.get(l.name) ?? 0) + l.qty);

export const orderStats = {
  count: orders.length,
  cli: orders.filter((o) => o.channel === 'cli').length,
  streamlit: orders.filter((o) => o.channel === 'streamlit').length,
  portions: orders.reduce((s, o) => s + o.items.reduce((t, l) => t + l.qty, 0), 0),
  dishes: portions.size,
  minTotal: Math.min(...orders.map((o) => o.total)),
  maxTotal: Math.max(...orders.map((o) => o.total)),
  first: orderDate(orders[0]),
  last: orderDate(orders[orders.length - 1]),
};

/** Dishes by portions ordered, most first. */
export const topDishes = [...portions.entries()]
  .map(([name, qty]) => ({ name, qty }))
  .sort((a, b) => b.qty - a.qty || a.name.localeCompare(b.name));

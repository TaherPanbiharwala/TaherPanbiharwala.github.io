import { onPage } from '../lifecycle';
import { HAND_CONNECTIONS } from './data';

interface Slot {
  points: [number, number][];
  box: [number, number, number, number];
  confidence: number;
}
interface Item {
  clip: string;
  activity: string;
  frame: number;
  src: string;
  grade: 'ok' | 'poor-skeleton' | 'wrong-side' | 'missed';
  note: string;
  left: Slot | null;
  right: Slot | null;
}
type Side = 'left' | 'right';
type Click = { x: number; y: number } | 'absent' | null;

const GRADE: Record<Item['grade'], string> = {
  ok: 'OK',
  'poor-skeleton': 'Poor skeleton',
  'wrong-side': 'Wrong side',
  missed: 'Missed',
};
const W = 1600;
const H = 900;
const NS = 'http://www.w3.org/2000/svg';

onPage((signal) => {
  const root = document.querySelector<HTMLElement>('[data-blind]');
  if (!root) return;
  const raw = root.querySelector('[data-bt-data]')?.textContent;
  if (!raw) return;
  const items = JSON.parse(raw) as Item[];
  const q = <T extends Element>(sel: string) => root.querySelector<T>(sel) as T;
  const stage = q<HTMLElement>('[data-bt-stage]');
  const img = q<HTMLImageElement>('[data-bt-img]');
  const svg = q<SVGSVGElement>('[data-bt-svg]');
  const prompt = q<HTMLElement>('[data-bt-prompt]');
  const tag = q<HTMLElement>('[data-bt-tag]');
  const nEl = q<HTMLElement>('[data-bt-n]');
  const absentLabel = q<HTMLElement>('[data-bt-absent-label]');
  const verdict = q<HTMLElement>('[data-bt-verdict]');
  const checks = q<HTMLElement>('[data-bt-checks]');
  const summary = q<HTMLElement>('[data-bt-summary]');
  const nextLabel = q<HTMLElement>('[data-bt-next-label]');
  const css = getComputedStyle(document.documentElement);
  const color = {
    left: css.getPropertyValue('--hand-left-bright').trim() || '#3ee89e',
    right: css.getPropertyValue('--hand-right-bright').trim() || '#ff6fc8',
  };

  let i = 0;
  let side: Side = 'left';
  let clicks: Record<Side, Click> = { left: null, right: null };
  let agreed = 0;
  let placed = 0;
  let placedOf = 0;

  const show = (step: string) => {
    root
      .querySelectorAll<HTMLElement>('[data-bt-step]')
      .forEach((el) => (el.hidden = el.dataset.btStep !== step));
    stage.dataset.mode = step === 'locate' ? 'open' : 'locked';
  };

  const el = (name: string, attrs: Record<string, string | number>) => {
    const n = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    svg.appendChild(n);
    return n;
  };

  const drawClick = (s: Side, c: Click) => {
    if (!c || c === 'absent') return;
    const x = c.x * W;
    const y = c.y * H;
    el('circle', { cx: x, cy: y, r: 22, fill: 'none', stroke: '#fff', 'stroke-width': 7, opacity: 0.85 });
    el('circle', { cx: x, cy: y, r: 22, fill: 'none', stroke: color[s], 'stroke-width': 4 });
    const t = el('text', {
      x: x + 30,
      y: y + 9,
      fill: '#fff',
      'font-size': 30,
      'font-family': 'ui-monospace, monospace',
      'font-weight': 700,
      stroke: '#0c0e11',
      'stroke-width': 6,
      'paint-order': 'stroke',
    });
    t.textContent = `you: ${s === 'left' ? 'L' : 'R'}`;
  };

  const drawHand = (s: Side, slot: Slot) => {
    const P = slot.points.map(([x, y]) => [x * W, y * H]);
    const [x0, y0, x1, y1] = slot.box;
    el('rect', {
      x: x0 * W,
      y: y0 * H,
      width: (x1 - x0) * W,
      height: (y1 - y0) * H,
      rx: 10,
      fill: 'none',
      stroke: color[s],
      'stroke-width': 3,
      'stroke-dasharray': '14 10',
      opacity: 0.9,
    });
    const d = HAND_CONNECTIONS.map(([a, b]) => `M${P[a][0]} ${P[a][1]}L${P[b][0]} ${P[b][1]}`).join('');
    el('path', { d, stroke: 'rgba(6,8,10,.55)', 'stroke-width': 9, 'stroke-linecap': 'round', fill: 'none' });
    el('path', { d, stroke: color[s], 'stroke-width': 4.5, 'stroke-linecap': 'round', fill: 'none' });
    P.forEach(([x, y], k) =>
      el('circle', {
        cx: x,
        cy: y,
        r: k === 0 ? 8 : 6,
        fill: color[s],
        stroke: 'rgba(6,8,10,.7)',
        'stroke-width': 2.5,
      }),
    );
    const t = el('text', {
      x: x0 * W + 8,
      y: y0 * H - 12,
      fill: color[s],
      'font-size': 32,
      'font-family': 'ui-monospace, monospace',
      'font-weight': 700,
      stroke: '#0c0e11',
      'stroke-width': 6,
      'paint-order': 'stroke',
    });
    t.textContent = s === 'left' ? 'L' : 'R';
  };

  const redraw = (overlay: boolean) => {
    svg.replaceChildren();
    const it = items[i];
    if (overlay) {
      if (it.left) drawHand('left', it.left);
      if (it.right) drawHand('right', it.right);
    }
    drawClick('left', clicks.left);
    drawClick('right', clicks.right);
  };

  const askLocate = (s: Side) => {
    side = s;
    const word = `<strong class="${s === 'left' ? 'hand-l' : 'hand-r'}">${s}</strong>`;
    prompt.innerHTML =
      s === 'left'
        ? `Step 1 of 3 · Without any overlay: click the centre of the wearer’s ${word} hand.`
        : `Step 2 of 3 · Now the wearer’s ${word} hand.`;
    absentLabel.textContent = `${s} hand not visible`;
    show('locate');
  };

  const load = (k: number) => {
    i = k;
    clicks = { left: null, right: null };
    const it = items[i];
    img.src = it.src;
    img.alt = `${it.activity}: a first-person frame showing the wearer's hands`;
    tag.textContent = `${it.clip} · frame ${it.frame}`;
    nEl.textContent = String(i + 1);
    root.querySelectorAll('[data-bt-grade]').forEach((b) => b.removeAttribute('aria-pressed'));
    redraw(false);
    askLocate('left');
  };

  const toGrade = () => {
    prompt.innerHTML = 'Step 3 of 3 · MediaPipe’s published answer is in. How good is it?';
    redraw(true);
    show('grade');
  };

  const inBox = (c: { x: number; y: number }, slot: Slot | null) =>
    !!slot && c.x >= slot.box[0] && c.x <= slot.box[2] && c.y >= slot.box[1] && c.y <= slot.box[3];

  const checkLine = (s: Side): string | null => {
    const it = items[i];
    const c = clicks[s];
    const other: Side = s === 'left' ? 'right' : 'left';
    const name = `<span class="${s === 'left' ? 'hand-l' : 'hand-r'}">${s}</span>`;
    if (c === null) return null;
    if (c === 'absent') {
      return it[s]
        ? `<li><span class="no">✗</span><span>You said the ${name} hand isn’t visible, but MediaPipe drew one.</span></li>`
        : `<li><span class="yes">✓</span><span>You said the ${name} hand isn’t visible, and MediaPipe found none either.</span></li>`;
    }
    placedOf++;
    if (inBox(c, it[s])) {
      placed++;
      return `<li><span class="yes">✓</span><span>Your ${name}-hand click sits inside MediaPipe’s ${name} box: right place, right side.</span></li>`;
    }
    if (inBox(c, it[other])) {
      return `<li><span class="no">✗</span><span>Your ${name}-hand click is inside MediaPipe’s <span class="${other === 'left' ? 'hand-l' : 'hand-r'}">${other}</span> box: the hand was found, on the wrong side.</span></li>`;
    }
    return `<li><span class="no">✗</span><span>No MediaPipe box at your ${name}-hand click: for that hand, a miss.</span></li>`;
  };

  const grade = (g: Item['grade']) => {
    const it = items[i];
    root
      .querySelectorAll('[data-bt-grade]')
      .forEach((b) => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.btGrade === g)));
    const same = g === it.grade;
    if (same) agreed++;
    verdict.innerHTML = `${same ? '<strong>We agree.</strong>' : `<strong>I graded it ${GRADE[it.grade]}</strong> (you said ${GRADE[g]}).`} ${it.note}`;
    const lines = [checkLine('left'), checkLine('right')].filter(Boolean);
    checks.innerHTML = lines.length
      ? lines.join('')
      : '<li><span>–</span><span>You skipped the blind step, so there are no clicks to check.</span></li>';
    nextLabel.textContent = i === items.length - 1 ? 'see your score' : 'next frame';
    prompt.innerHTML = `Frame ${i + 1} · ${it.activity}`;
    show('result');
  };

  const finish = () => {
    svg.replaceChildren();
    prompt.innerHTML = 'Done.';
    const clicksLine = placedOf
      ? ` Your clicks put ${placed} of ${placedOf} hands in the right place on the right side; across 1,956 hands in 1,012 frames, MediaPipe scores 87.2% on that same test.`
      : '';
    summary.innerHTML = `You matched my grade on <strong>${agreed} of ${items.length}</strong> frames.${clicksLine} I graded all 1,012 sampled frames this way, in about an hour.`;
    show('done');
  };

  stage.addEventListener(
    'click',
    (e) => {
      if (stage.dataset.mode !== 'open') return;
      const r = stage.getBoundingClientRect();
      clicks[side] = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
      redraw(false);
      if (side === 'left') askLocate('right');
      else toGrade();
    },
    { signal },
  );
  q('[data-bt-absent]').addEventListener(
    'click',
    () => {
      clicks[side] = 'absent';
      if (side === 'left') askLocate('right');
      else toGrade();
    },
    { signal },
  );
  q('[data-bt-skip]').addEventListener('click', toGrade, { signal });
  root
    .querySelectorAll<HTMLButtonElement>('[data-bt-grade]')
    .forEach((b) => b.addEventListener('click', () => grade(b.dataset.btGrade as Item['grade']), { signal }));
  q('[data-bt-next]').addEventListener('click', () => (i === items.length - 1 ? finish() : load(i + 1)), {
    signal,
  });
  q('[data-bt-restart]').addEventListener(
    'click',
    () => {
      agreed = placed = placedOf = 0;
      load(0);
    },
    { signal },
  );

  load(0);
});

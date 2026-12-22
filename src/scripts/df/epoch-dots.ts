import { onPage, prefersReducedMotion } from '../lifecycle';
import { region } from './dots';

/**
 * Slider and play button for the 2,200-dot chart. The markup already shows the last step (the final check), so without
 * this script the chart is complete and the controls stay hidden. With reduced motion only the slider appears.
 */
const STEP_MS = 190;

onPage((signal) => {
  const root = document.querySelector<HTMLElement>('[data-df-dots]');
  if (!root) return;
  const find = <T extends Element>(name: string) => root.querySelector<T>(`[data-dots-${name}]`);
  const controls = find<HTMLElement>('controls');
  const range = find<HTMLInputElement>('range');
  const button = find<HTMLButtonElement>('play');
  const right = find<SVGPathElement>('right');
  const wrong = find<SVGPathElement>('wrong');
  const when = find<HTMLElement>('when');
  const counts = { right: find('right-n'), wrong: find('wrong-n'), share: find('share') };
  if (!controls || !range || !button || !right || !wrong || !when) return;

  /** right answers per step: one per epoch, then the final check */
  const rights: number[] = JSON.parse(root.dataset.right ?? '[]');
  const faces = Number(root.dataset.faces);
  const last = rights.length;
  const fmt = (n: number) => n.toLocaleString('en-US');

  const show = (step: number) => {
    const n = rights[step - 1];
    const label = step === last ? 'Final check, after training' : `After epoch ${step} of ${last - 1}`;
    right.setAttribute('d', region(0, n));
    wrong.setAttribute('d', region(n, faces));
    when.textContent = label;
    if (counts.right) counts.right.textContent = fmt(n);
    if (counts.wrong) counts.wrong.textContent = fmt(faces - n);
    if (counts.share) counts.share.textContent = `${((n / faces) * 100).toFixed(1)}%`;
    range.value = String(step);
    range.setAttribute('aria-valuetext', `${label}: ${fmt(n)} right, ${fmt(faces - n)} wrong`);
  };

  let timer = 0;
  const setPlaying = (on: boolean) => {
    root.toggleAttribute('data-playing', on);
    button.setAttribute('aria-label', on ? 'Stop' : 'Play the 32 epochs');
  };
  const stop = () => {
    window.clearInterval(timer);
    timer = 0;
    setPlaying(false);
  };
  const play = () => {
    let step = 1;
    show(step);
    setPlaying(true);
    timer = window.setInterval(() => {
      step += 1;
      show(step);
      if (step >= last) stop();
    }, STEP_MS);
  };

  range.addEventListener(
    'input',
    () => {
      stop();
      show(Number(range.value));
    },
    { signal },
  );
  button.addEventListener('click', () => (timer ? stop() : play()), { signal });
  button.hidden = prefersReducedMotion();
  controls.hidden = false;
  signal.addEventListener('abort', stop);
});

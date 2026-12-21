import { onPage, prefersReducedMotion } from '../lifecycle';

/**
 * Hero replay: types the question, shows the search step, then the answer, then the sources. Plays once when the
 * figure first comes into view. The button skips to the end while playing and replays afterwards. With reduced
 * motion the finished answer stays put and the button does nothing visible.
 */
onPage((signal) => {
  const root = document.querySelector<HTMLElement>('[data-cb-replay]');
  if (!root || prefersReducedMotion()) return;
  const q = root.querySelector<HTMLElement>('[data-q]');
  const btn = root.querySelector<HTMLButtonElement>('[data-replay-btn]');
  if (!q || !btn) return;

  const full = q.textContent ?? '';
  let timers: number[] = [];
  let playing = false;

  const clear = () => {
    timers.forEach((t) => window.clearTimeout(t));
    timers = [];
  };
  const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
  const setButton = () => btn.setAttribute('aria-label', playing ? 'Skip to the answer' : 'Replay the answer');

  // Ends on the last step (not by removing data-step) so the search line stays and the card doesn't jump.
  const finish = () => {
    clear();
    q.textContent = full;
    root.dataset.step = '3';
    playing = false;
    setButton();
  };

  const play = () => {
    clear();
    playing = true;
    setButton();
    root.dataset.step = '0';
    q.textContent = '';
    const typeMs = 26;
    for (let i = 1; i <= full.length; i++) at(i * typeMs, () => (q.textContent = full.slice(0, i)));
    const typed = full.length * typeMs;
    at(typed + 350, () => (root.dataset.step = '1'));
    at(typed + 1400, () => (root.dataset.step = '2'));
    at(typed + 2600, () => (root.dataset.step = '3'));
    at(typed + 3400, finish);
  };

  btn.addEventListener('click', () => (playing ? finish() : play()), { signal });

  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      play();
    },
    { threshold: 0.4 },
  );
  io.observe(root);

  signal.addEventListener('abort', () => {
    io.disconnect();
    clear();
  });
});

import { onPage, prefersReducedMotion } from '../lifecycle';

/**
 * Hero replay for the AI Waiter page: types each guest message, shows each waiter reply, then the kitchen ticket.
 * Plays once when the figure first comes into view. The button skips to the end while playing and replays
 * afterwards. With reduced motion the finished conversation stays put.
 */
onPage((signal) => {
  const root = document.querySelector<HTMLElement>('[data-aw-replay]');
  if (!root || prefersReducedMotion()) return;
  const btn = root.querySelector<HTMLButtonElement>('[data-replay-btn]');
  const steps = [...root.querySelectorAll<HTMLElement>('[data-step]')].sort(
    (a, b) => Number(a.dataset.step) - Number(b.dataset.step),
  );
  if (!btn || steps.length === 0) return;

  const typed = steps.map((s) => s.querySelector<HTMLElement>('[data-type]'));
  const full = typed.map((t) => t?.textContent?.trim() ?? '');
  let timers: number[] = [];
  let playing = false;

  const clear = () => {
    timers.forEach((t) => window.clearTimeout(t));
    timers = [];
  };
  const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
  const setButton = () =>
    btn.setAttribute('aria-label', playing ? 'Skip to the end of the conversation' : 'Replay the conversation');

  const finish = () => {
    clear();
    steps.forEach((s, i) => {
      s.classList.remove('is-pending');
      const t = typed[i];
      if (t) {
        t.textContent = full[i];
        t.classList.remove('is-typing');
      }
    });
    playing = false;
    setButton();
  };

  const play = () => {
    clear();
    playing = true;
    setButton();
    steps.forEach((s, i) => {
      s.classList.add('is-pending');
      const t = typed[i];
      if (t) t.textContent = '';
    });

    const typeMs = 24;
    let time = 300;
    steps.forEach((s, i) => {
      const t = typed[i];
      at(time, () => s.classList.remove('is-pending'));
      if (t) {
        const text = full[i];
        at(time, () => t.classList.add('is-typing'));
        for (let c = 1; c <= text.length; c++) at(time + c * typeMs, () => (t.textContent = text.slice(0, c)));
        time += text.length * typeMs + 250;
        at(time, () => t.classList.remove('is-typing'));
        time += 650;
      } else {
        time += 1300;
      }
    });
    at(time, finish);
  };

  btn.addEventListener('click', () => (playing ? finish() : play()), { signal });

  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      play();
    },
    { threshold: 0.35 },
  );
  io.observe(root);

  signal.addEventListener('abort', () => {
    io.disconnect();
    clear();
  });
});

import { onPage, prefersReducedMotion } from './lifecycle';

/** Fade-and-rise elements with `.reveal` as they enter the viewport. */
function initReveal(signal: AbortSignal) {
  const els = document.querySelectorAll<HTMLElement>('.reveal:not(.is-in)');
  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  els.forEach((el) => io.observe(el));
  signal.addEventListener('abort', () => io.disconnect());
}

/**
 * Count numbers up when they scroll into view. The server renders the final value
 * (so no-JS and crawlers see real numbers); we only animate from zero on first sight.
 */
function initCountUp(signal: AbortSignal) {
  const els = document.querySelectorAll<HTMLElement>('[data-count]');
  if (!els.length) return;
  const reduce = prefersReducedMotion();

  const run = (el: HTMLElement) => {
    const to = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals ?? 0);
    const prefix = el.dataset.prefix ?? '';
    const suffix = el.dataset.suffix ?? '';
    const grouped = el.dataset.grouped === 'true';
    const fmt = (v: number) =>
      prefix +
      (grouped
        ? v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
        : v.toFixed(decimals)) +
      suffix;
    if (reduce || !Number.isFinite(to)) return;
    const start = performance.now();
    const duration = 1400;
    const tick = (now: number) => {
      if (signal.aborted) return;
      const p = Math.min(1, (now - start) / duration);
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = fmt(to * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        run(entry.target as HTMLElement);
      }
    },
    { threshold: 0.6 },
  );
  els.forEach((el) => io.observe(el));
  signal.addEventListener('abort', () => io.disconnect());
}

/** Radial highlight that follows the pointer inside `.spot` cards. */
function initSpotlight(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>('.spot').forEach((el) => {
    el.addEventListener(
      'pointermove',
      (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      },
      { signal, passive: true },
    );
  });
}

/** Buttons with `data-copy="text"` copy to the clipboard and briefly confirm. */
function initCopy(signal: AbortSignal) {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    btn.addEventListener(
      'click',
      async () => {
        const value = btn.dataset.copy;
        if (!value) return;
        try {
          await navigator.clipboard.writeText(value);
        } catch {
          return;
        }
        const label = btn.querySelector<HTMLElement>('[data-copy-label]');
        const previous = label?.textContent ?? '';
        btn.dataset.copied = 'true';
        if (label) label.textContent = 'copied';
        window.setTimeout(() => {
          delete btn.dataset.copied;
          if (label) label.textContent = previous;
        }, 1600);
      },
      { signal },
    );
  });
}

onPage((signal) => {
  initReveal(signal);
  initCountUp(signal);
  initSpotlight(signal);
  initCopy(signal);
});

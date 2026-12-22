import { onPage, prefersReducedMotion } from '../lifecycle';

/**
 * Draws a LineChart that has the `replay` prop from left to right by widening its clip rectangle: once when the chart
 * comes into view, and again from its button. With reduced motion the finished chart stays put and there is no button.
 */
const DURATION_MS = 3200;

onPage((signal) => {
  if (prefersReducedMotion()) return;
  document.querySelectorAll<HTMLElement>('[data-lc-replay]').forEach((chart) => {
    const clip = chart.querySelector<SVGRectElement>('[data-lc-clip]');
    const button = chart.querySelector<HTMLButtonElement>('[data-lc-button]');
    if (!clip || !button) return;
    const full = Number(clip.getAttribute('width'));
    let frame = 0;

    const finish = () => {
      cancelAnimationFrame(frame);
      clip.setAttribute('width', String(full));
      chart.removeAttribute('data-lc-playing');
    };
    const play = () => {
      cancelAnimationFrame(frame);
      clip.setAttribute('width', '0');
      chart.setAttribute('data-lc-playing', '');
      const start = performance.now();
      const draw = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - start) / DURATION_MS));
        clip.setAttribute('width', (full * p).toFixed(1));
        if (p < 1) frame = requestAnimationFrame(draw);
        else finish();
      };
      frame = requestAnimationFrame(draw);
    };

    button.hidden = false;
    button.addEventListener('click', play, { signal });
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.45 },
    );
    io.observe(chart);
    signal.addEventListener('abort', () => {
      io.disconnect();
      finish();
    });
  });
});

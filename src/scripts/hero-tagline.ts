/**
 * Hero tagline: each line from profile.taglines is "generated" word by word, held, erased, and replaced by the
 * next, with the "see the evidence" link following along. Reduced motion keeps the first line, static.
 */
import { profile } from '@/data/profile';
import { onPage, prefersReducedMotion } from './lifecycle';

onPage((signal) => {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const taglineEl = hero?.querySelector<HTMLElement>('[data-tagline]');
  const taglineLink = hero?.querySelector<HTMLAnchorElement>('[data-tagline-link]');
  if (!taglineEl || !taglineLink || prefersReducedMotion() || profile.taglines.length < 2) return;

  const timers: number[] = [];
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
  signal.addEventListener('abort', () => timers.forEach(clearTimeout));
  let index = 0;

  const setTagline = (k: number) => {
    const t = profile.taglines[k];
    taglineLink.href = t.href;
    return t.text;
  };

  const stream = (text: string, done: () => void) => {
    const tokens = text.match(/\S+\s*|\s+/g) ?? [text];
    let out = '';
    let k = 0;
    const next = () => {
      if (signal.aborted) return;
      if (k >= tokens.length) return done();
      out += tokens[k++];
      taglineEl.textContent = out;
      later(next, 45 + Math.random() * 70);
    };
    next();
  };

  const erase = (done: () => void) => {
    const text = taglineEl.textContent ?? '';
    let n = text.length;
    const next = () => {
      if (signal.aborted) return;
      n = Math.max(0, n - 3);
      taglineEl.textContent = text.slice(0, n);
      if (n === 0) return done();
      later(next, 14);
    };
    next();
  };

  const cycle = () => {
    later(() => {
      erase(() => {
        index = (index + 1) % profile.taglines.length;
        const text = setTagline(index);
        later(() => stream(text, cycle), 260);
      });
    }, 4200);
  };

  taglineEl.textContent = '';
  const text = setTagline(0);
  later(() => stream(text, cycle), 650);
});

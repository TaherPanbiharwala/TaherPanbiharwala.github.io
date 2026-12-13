import { onPage } from './lifecycle';

/**
 * Email and phone are shipped base64-encoded and reversed (see lib/obfuscate.ts), then assembled
 * here. Humans see normal links; naive scrapers grepping the HTML for addresses find nothing.
 */
const decode = (encoded: string) => atob(encoded).split('').reverse().join('');

onPage(() => {
  document.querySelectorAll<HTMLElement>('[data-obf]').forEach((el) => {
    const value = decode(el.dataset.obf ?? '');
    const kind = el.dataset.kind;
    const display = kind === 'phone' ? (el.dataset.display ? decode(el.dataset.display) : value) : value;

    el.querySelectorAll<HTMLElement>('[data-obf-text]').forEach((t) => (t.textContent = display));
    el.querySelectorAll<HTMLAnchorElement>('a[data-obf-href]').forEach((a) => {
      a.href = kind === 'phone' ? `tel:${value}` : `mailto:${value}`;
    });
    el.querySelectorAll<HTMLElement>('[data-obf-copy]').forEach((b) => (b.dataset.copy = display));
    el.removeAttribute('data-obf');
  });
});

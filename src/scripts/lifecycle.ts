/**
 * Astro's <ClientRouter /> swaps pages without a full reload, so module scripts run once.
 * `onPage` re-runs an initialiser on every page load and hands it an AbortSignal that fires
 * right before the next swap — pass it to addEventListener / use it to disconnect observers.
 */
export function onPage(init: (signal: AbortSignal) => void): void {
  document.addEventListener('astro:page-load', () => {
    const controller = new AbortController();
    document.addEventListener('astro:before-swap', () => controller.abort(), { once: true });
    init(controller.signal);
  });
}

export const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Reads a CSS custom property from :root (used by canvas renderers that need real colours). */
export const cssVar = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

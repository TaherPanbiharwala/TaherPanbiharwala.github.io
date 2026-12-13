import { onPage } from './lifecycle';

onPage((signal) => {
  const header = document.querySelector<HTMLElement>('[data-nav]');
  if (!header) return;

  // Hairline border + denser glass once the page has scrolled.
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true, signal });

  // Scroll-spy: highlight the link for the section in the middle of the viewport (home page only).
  // Every top-level section is observed, so entering one without a nav link (hero, skills,
  // archive, contact) clears the highlight instead of leaving a stale one behind.
  const links = [...header.querySelectorAll<HTMLAnchorElement>('[data-spy]')];
  const sections = links.some((l) => document.getElementById(l.dataset.spy ?? ''))
    ? [...document.querySelectorAll<HTMLElement>('main > section')]
    : [];
  if (sections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          for (const link of links) link.toggleAttribute('data-active', link.dataset.spy === entry.target.id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    signal.addEventListener('abort', () => io.disconnect());
  }

  // Mobile menu.
  const menu = header.querySelector<HTMLElement>('[data-menu]');
  const openBtn = header.querySelector<HTMLButtonElement>('[data-menu-open]');
  const closeBtn = header.querySelector<HTMLButtonElement>('[data-menu-close]');
  if (!menu || !openBtn || !closeBtn) return;

  const setOpen = (open: boolean, restoreFocus = true) => {
    menu.hidden = !open;
    openBtn.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('menu-open', open);
    if (open) closeBtn.focus();
    else if (restoreFocus) openBtn.focus();
  };
  openBtn.addEventListener('click', () => setOpen(true), { signal });
  closeBtn.addEventListener('click', () => setOpen(false), { signal });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false, false), { signal }));
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && !menu.hidden) setOpen(false);
    },
    { signal },
  );
  signal.addEventListener('abort', () => document.documentElement.classList.remove('menu-open'));
});

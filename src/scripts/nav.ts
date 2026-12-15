import { onPage } from './lifecycle';

onPage((signal) => {
  const header = document.querySelector<HTMLElement>('[data-nav]');
  if (!header) return;

  // Hairline border + denser glass once the page has scrolled.
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true, signal });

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
  menu
    .querySelectorAll('a')
    .forEach((a) => a.addEventListener('click', () => setOpen(false, false), { signal }));
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && !menu.hidden) setOpen(false);
    },
    { signal },
  );
  signal.addEventListener('abort', () => document.documentElement.classList.remove('menu-open'));
});

import { onPage } from '../lifecycle';

/**
 * Chapter scroll-spy for the EgoAnnotate microsite. Marks the chapter whose top has most recently
 * crossed the upper third of the viewport, keeps the active chip visible in the mobile strip,
 * and fills the strip's progress line with overall reading progress.
 */
onPage((signal) => {
  const sections = [...document.querySelectorAll<HTMLElement>('[data-chapter]')];
  if (!sections.length) return;
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-chapter-link]')];
  const strip = document.querySelector<HTMLElement>('[data-strip]');
  const progress = document.querySelector<HTMLElement>('[data-chapter-progress]');
  let current = '';

  const setActive = (id: string) => {
    if (id === current) return;
    current = id;
    for (const a of links) {
      if (a.dataset.chapterLink === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
    const chip = strip?.querySelector<HTMLElement>(`[data-chapter-link="${id}"]`);
    if (strip && chip) {
      const target = chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2;
      strip.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
    }
  };

  const update = () => {
    const line = window.innerHeight * 0.34;
    let id = '';
    for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.id;
    setActive(id);
    if (progress) {
      const first = sections[0].offsetTop;
      const last = sections[sections.length - 1];
      const end = last.offsetTop + last.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, (window.scrollY - first + line) / Math.max(1, end - first)));
      progress.style.setProperty('--p', p.toFixed(4));
    }
  };

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true, signal });
  window.addEventListener('resize', onScroll, { passive: true, signal });
  update();
});

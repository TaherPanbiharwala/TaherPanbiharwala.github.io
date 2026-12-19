import { onPage } from '../lifecycle';

/** Rig comparison: the three muted loops play together while in view, unless paused. */
onPage((signal) => {
  const root = document.querySelector<HTMLElement>('[data-rigs]');
  if (!root) return;
  const videos = [...root.querySelectorAll<HTMLVideoElement>('[data-rig-video]')];
  const toggle = root.querySelector<HTMLButtonElement>('[data-rigs-toggle]');
  const label = root.querySelector<HTMLElement>('[data-rigs-label]');
  let userPaused = false;
  let inView = false;

  const apply = () => {
    const run = inView && !userPaused;
    for (const v of videos) {
      if (run) {
        if (v.preload === 'none') v.preload = 'auto';
        v.play().catch(() => {});
      } else v.pause();
    }
    toggle?.setAttribute('aria-pressed', String(userPaused));
    if (label) label.textContent = userPaused ? 'play all' : 'pause all';
  };

  toggle?.addEventListener(
    'click',
    () => {
      userPaused = !userPaused;
      if (!userPaused) videos.forEach((v) => (v.currentTime = 0)); // restart in sync
      apply();
    },
    { signal },
  );

  const io = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      apply();
    },
    // The cards stack on smaller screens, making the whole group taller than the viewport.
    // Start as soon as the group enters view instead of requiring 35% of it to fit onscreen.
    { threshold: 0.01 },
  );
  io.observe(root);
  apply();
  signal.addEventListener('abort', () => {
    io.disconnect();
    videos.forEach((v) => v.pause());
  });
});

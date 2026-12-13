import { onPage, prefersReducedMotion } from '../lifecycle';
import { absMs, eventAt, fmtTime } from './data';
import { EgoPlayer } from './player';

/**
 * Hero teaser: one clip loops with live landmarks and a ticker of the current event and hand states.
 * Loads after first paint (the poster is the visible frame until then) and pauses off-screen.
 */
onPage((signal) => {
  const root = document.querySelector<HTMLElement>('[data-ego-teaser]');
  if (!root) return;
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const id = root.dataset.clip;
  if (!stage || !id) return;

  const player = new EgoPlayer(stage, { landmarks: true, skeleton: true, labels: true });
  const reduce = prefersReducedMotion();
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const time = $('[data-t-time]');
  const step = $('[data-t-step]');
  const left = $('[data-t-left]');
  const right = $('[data-t-right]');
  const toggle = $<HTMLButtonElement>('[data-t-toggle]');
  let wantPlay = !reduce;
  let visible = true;

  const hand = (h: { verb: string | null; object: string | null; visible: boolean }) =>
    h.visible ? [h.verb, h.object].filter(Boolean).join(' · ') || '—' : 'not visible';

  player.onFrame((frame, clip) => {
    if (time) time.textContent = fmtTime(absMs(clip.meta, frame));
    const e = eventAt(clip, frame);
    if (step) step.textContent = e ? e.task_step : '—';
    if (left) left.textContent = e ? hand(e.left_hand) : 'left hand';
    if (right) right.textContent = e ? hand(e.right_hand) : 'right hand';
  });

  const syncButton = () => {
    if (!toggle) return;
    const playing = player.playing;
    toggle.setAttribute('aria-label', playing ? 'Pause the clip' : 'Play the clip');
    toggle.querySelector<HTMLElement>('[data-icon-pause]')!.hidden = !playing;
    toggle.querySelector<HTMLElement>('[data-icon-play]')!.hidden = playing;
  };
  player.video.addEventListener('play', syncButton, { signal });
  player.video.addEventListener('pause', syncButton, { signal });
  toggle?.addEventListener(
    'click',
    () => {
      wantPlay = !player.playing;
      if (!player.clip) start();
      else player.toggle();
    },
    { signal },
  );

  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    player.load(id, { autoplay: wantPlay && visible }).then(syncButton);
  };

  // Let the page paint first; the poster already shows the opening frame.
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
  if (idle) idle(() => !signal.aborted && start());
  else window.setTimeout(() => !signal.aborted && start(), 400);

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!player.clip) return;
    if (visible && wantPlay) player.play();
    else if (!visible) player.pause();
  });
  io.observe(stage);
  syncButton();

  signal.addEventListener('abort', () => {
    io.disconnect();
    player.destroy();
  });
});

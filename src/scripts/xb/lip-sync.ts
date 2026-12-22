import { onPage, prefersReducedMotion } from '../lifecycle';

/**
 * Lip-sync demo: while the clip plays, look up the servo value for the current 10 ms (the same numbers Manoo's code
 * sent to the mouth servo) and show it on the face, the needle, the number and the loudness strip. With reduced
 * motion only the number changes. Without this script the native audio controls stay and nothing moves.
 */
onPage((signal) => {
  document.querySelectorAll<HTMLElement>('[data-xb-lipsync]').forEach((root) => {
    const audio = root.querySelector<HTMLAudioElement>('[data-audio]');
    const btn = root.querySelector<HTMLButtonElement>('[data-play]');
    const label = root.querySelector<HTMLElement>('[data-play-label]');
    const face = root.querySelector<SVGElement>('[data-face]');
    const needle = root.querySelector<SVGElement>('[data-needle]');
    const readout = root.querySelector<HTMLElement>('[data-readout]');
    const playhead = root.querySelector<SVGLineElement>('[data-playhead]');
    if (!audio || !btn || !label || !face || !needle || !readout || !playhead) return;

    const values = (root.dataset.values ?? '').split(',').map(Number);
    const frameMs = Number(root.dataset.frameMs ?? 10);
    const still = prefersReducedMotion();
    const idle = 'Play Manoo’s voice';
    let raf = 0;

    root.classList.add('is-enhanced');
    btn.hidden = false;

    const show = (i: number) => {
      const v = values[i] ?? 0;
      readout.textContent = String(v);
      if (still) return;
      face.style.setProperty('--open', String(v / 180));
      needle.style.setProperty('--deg', String(v));
      playhead.setAttribute('x1', String(i * 2));
      playhead.setAttribute('x2', String(i * 2));
    };
    const tick = () => {
      show(Math.min(values.length - 1, Math.floor((audio.currentTime * 1000) / frameMs)));
      if (!audio.paused && !audio.ended) raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      root.classList.remove('is-playing');
    };

    btn.addEventListener(
      'click',
      () => {
        if (!audio.paused) {
          audio.pause();
          return;
        }
        if (audio.ended) audio.currentTime = 0;
        audio.play().catch(() => {
          label.textContent = idle;
        });
      },
      { signal },
    );
    audio.addEventListener(
      'play',
      () => {
        root.classList.add('is-playing');
        label.textContent = 'Pause';
        raf = requestAnimationFrame(tick);
      },
      { signal },
    );
    audio.addEventListener(
      'pause',
      () => {
        stop();
        label.textContent = audio.ended ? 'Play again' : idle;
      },
      { signal },
    );
    audio.addEventListener(
      'ended',
      () => {
        stop();
        show(0);
        label.textContent = 'Play again';
      },
      { signal },
    );

    signal.addEventListener('abort', () => {
      cancelAnimationFrame(raf);
      audio.pause();
    });
  });
});

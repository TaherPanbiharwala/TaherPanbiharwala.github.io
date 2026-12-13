import { onPage, prefersReducedMotion } from '../lifecycle';
import { type Clip, type EgoEvent, type EgoWindow, absMs, eventAt, fmtTime, handAt, windowAt } from './data';
import { EgoPlayer } from './player';
import { escapeHtml as esc } from '@/lib/escape-html';

const HF = 'https://huggingface.co/datasets/TaherPanbiharwala/EgoAnnotate/blob/main';
const CONTACTS = ['grip', 'pinch', 'push', 'pull', 'twist', 'slide', 'reach', 'release', 'none'];

onPage((signal) => {
  const found = document.querySelector<HTMLElement>('[data-explorer]');
  if (!found) return;
  const root: HTMLElement = found;
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel) as T;
  const stage = $('[data-ex-stage]');
  const timeline = $('[data-ex-timeline]');
  const minimap = $('[data-ex-minimap]');
  const timeEl = $('[data-ex-time]');
  const tag = $('[data-ex-tag]');
  const loading = $('[data-ex-loading]');
  const playBtn = $<HTMLButtonElement>('[data-ex-play]');
  const head = $('[data-ins-head]');
  const now = $('[data-ins-now]');
  const rows = $('[data-ins-rows]');
  const summary = $('[data-ex-summary]');
  const stepsEl = $('[data-ex-steps]');
  const reduce = prefersReducedMotion();

  const player = new EgoPlayer(stage, { landmarks: true, skeleton: true, labels: true });
  let clip: Clip | null = null;
  let playhead: HTMLElement | null = null;
  let mmPos: HTMLElement | null = null;
  let curEvent: EgoEvent | null = null;
  let curWindow: EgoWindow | null = null;

  // ---------------------------------------------------------------- loading a clip
  async function open(id: string, at?: { absMs?: number; scroll?: boolean; play?: boolean }) {
    root.querySelectorAll<HTMLButtonElement>('[data-clip]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.clip === id));
    });
    loading.hidden = false;
    if (at?.scroll) root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    let c: Clip | null = null;
    try {
      c = await player.load(id);
    } catch {
      loading.textContent = 'could not load this clip';
      return;
    }
    if (!c) return;
    loading.hidden = true;
    clip = c;
    curEvent = curWindow = null;
    tag.textContent = `${c.meta.clip} · ${c.meta.activity.toLowerCase()}`;
    buildTimeline(c);
    buildMinimap(c);
    summary.textContent = c.meta.summary;
    stepsEl.innerHTML = c.meta.steps.map((s) => `<li>${esc(s)}</li>`).join('');
    if (at?.absMs != null) player.seekMs(at.absMs - c.meta.excerpt.start_ms);
    else player.seekFrame(0);
    if (at?.play && !reduce) player.play();
  }

  // ---------------------------------------------------------------- timeline
  function buildTimeline(c: Clip) {
    const m = c.meta;
    const ex0 = m.excerpt.start_ms;
    const span = m.excerpt.end_ms - ex0;
    const frameMs = 1000 / m.fps;
    const pct = (ms: number) => Math.min(100, Math.max(0, ((ms - ex0) / span) * 100));
    const box = (a: number, b: number) => `left:${pct(a)}%;width:${Math.max(0.35, pct(b) - pct(a))}%`;
    const rel = (f: number) => ex0 + m.t[f];

    const ticks: string[] = [];
    // one label per ~60 px of track, rounded to 1, 2, 3 or 6 seconds
    const px = Math.max(160, timeline.clientWidth - 110);
    const raw = span / 1000 / (px / 60);
    const stepS = [1, 2, 3, 6].find((s) => s >= raw) ?? 6;
    for (let s = Math.ceil(ex0 / 1000 / stepS) * stepS; s * 1000 <= m.excerpt.end_ms; s += stepS) {
      ticks.push(`<span class="tl-tick" style="left:${pct(s * 1000)}%">${s}s</span>`);
    }

    const windows = m.windows
      .map(
        (w) =>
          `<button type="button" class="tl-seg tl-w" data-seek="${w.start_ms}" data-window="${w.window_idx}" style="${box(w.start_ms, w.end_ms)}" title="${esc(w.caption)}">w${w.window_idx} · ${esc(w.caption)}</button>`,
      )
      .join('');
    const events = m.events
      .map(
        (e) =>
          `<button type="button" class="tl-seg tl-e" data-seek="${e.start_ms}" data-event="${e.event_idx}" style="${box(e.start_ms, e.end_ms)}" title="${esc(e.action_caption)}">${esc(e.task_step)}</button>`,
      )
      .join('');
    const handLane = (side: 'left_hand' | 'right_hand') =>
      m.events
        .map((e) => {
          const h = e[side];
          const ct = h.contact_type ?? 'null';
          const label = h.visible ? `${h.verb ?? '—'}` : 'not visible';
          const tip = `${side === 'left_hand' ? 'Left' : 'Right'} hand: ${[h.verb, h.object].filter(Boolean).join(' ')}${h.target ? ` → ${h.target}` : ''} · contact: ${h.contact_type ?? 'not recorded'}`;
          return `<button type="button" class="tl-seg tl-c ct-${esc(ct)}" data-seek="${e.start_ms}" style="${box(e.start_ms, e.end_ms)}" title="${esc(tip)}">${esc(label)}</button>`;
        })
        .join('');
    const runs = (side: 'left' | 'right') =>
      m.tracks[side]
        .map(
          ([a, b, id], k) =>
            `<span class="tl-run ${side[0]}${k % 2 ? ' alt' : ''}" style="${box(rel(a), rel(b) + frameMs)}" title="${side} slot · track ${id} · ${fmtTime(rel(a))}–${fmtTime(rel(b))}">#${id}</span>`,
        )
        .join('');
    const conf = (side: 'left' | 'right', color: string) => {
      const pts = m.conf[side];
      const segs: string[] = [];
      let cur: string[] = [];
      pts.forEach((v, i) => {
        const present = v != null && handAt(c, i, side === 'left' ? 0 : 1);
        if (present)
          cur.push(
            `${((i / Math.max(1, pts.length - 1)) * 100).toFixed(2)},${(100 - (v as number) * 100).toFixed(1)}`,
          );
        else if (cur.length) {
          segs.push(cur.join(' '));
          cur = [];
        }
      });
      if (cur.length) segs.push(cur.join(' '));
      return segs
        .map(
          (s) =>
            `<polyline points="${s}" fill="none" stroke="${color}" stroke-width="1.4" vector-effect="non-scaling-stroke" />`,
        )
        .join('');
    };

    timeline.innerHTML = `
      <div class="tl-axis" aria-hidden="true">${ticks.join('')}</div>
      <div class="tl-lane"><span class="tl-name">windows<br>6 s</span><div class="tl-track" data-track>${windows}</div></div>
      <div class="tl-lane"><span class="tl-name">events</span><div class="tl-track" data-track>${events}</div></div>
      <div class="tl-lane"><span class="tl-name hand-l">left hand</span><div class="tl-track" data-track>${handLane('left_hand')}</div></div>
      <div class="tl-lane"><span class="tl-name hand-r">right hand</span><div class="tl-track" data-track>${handLane('right_hand')}</div></div>
      <div class="tl-lane"><span class="tl-name">track IDs<br><span class="hand-l">L</span> / <span class="hand-r">R</span></span>
        <div class="tl-track tall" data-track>
          <div class="tl-track-row" style="top:0.15rem">${runs('left')}</div>
          <div class="tl-track-row" style="top:1.2rem">${runs('right')}</div>
        </div></div>
      <div class="tl-lane"><span class="tl-name">confidence</span>
        <div class="tl-track tall" data-track>
          <svg class="tl-conf" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${conf('left', 'var(--hand-left)')}${conf('right', 'var(--hand-right)')}</svg>
        </div></div>
      <div class="tl-legend" aria-hidden="true">${CONTACTS.map((k) => `<span><i class="ct-${k}"></i>${k}</span>`).join('')}<span>gaps = no hand detected</span></div>
      <div class="tl-playhead" data-playhead></div>`;
    playhead = timeline.querySelector('[data-playhead]');
  }

  function placePlayhead(frame: number) {
    if (!clip || !playhead) return;
    const track = timeline.querySelector<HTMLElement>('[data-track]');
    if (!track) return;
    const m = clip.meta;
    const p = m.t[frame] / (m.excerpt.end_ms - m.excerpt.start_ms);
    const x = track.offsetLeft + p * track.clientWidth;
    playhead.style.transform = `translateX(${x}px)`;
  }

  // ---------------------------------------------------------------- minimap
  function buildMinimap(c: Clip) {
    const m = c.meta;
    const full = m.excerpt.full_ms;
    const p = (ms: number) => (ms / full) * 100;
    const bars = m.minimap
      .map(([a, b, label]) => {
        const inside = b > m.excerpt.start_ms && a < m.excerpt.end_ms;
        return `<span class="mm-e${inside ? ' in' : ''}" style="left:${p(a)}%;width:${Math.max(0.2, p(b) - p(a))}%" title="${esc(label)} · ${fmtTime(a)}"></span>`;
      })
      .join('');
    const what = m.excerpt.whole
      ? 'the whole clip'
      : `this excerpt, ${fmtTime(m.excerpt.start_ms)}–${fmtTime(m.excerpt.end_ms)}`;
    minimap.innerHTML = `
      <div class="mm" aria-hidden="true">${bars}
        <span class="mm-bracket" style="left:${p(m.excerpt.start_ms)}%;width:${p(m.excerpt.end_ms) - p(m.excerpt.start_ms)}%"></span>
        <span class="mm-pos" data-mm-pos></span>
      </div>
      <div class="mm-caption">
        <span>full clip ${fmtTime(full)} · ${m.minimap.length} events · showing ${what}</span>
        <a href="${HF}/annotated-videos/${m.clip}.mp4" class="link-u" target="_blank" rel="noopener">full annotated video on Hugging Face ↗</a>
      </div>`;
    mmPos = minimap.querySelector('[data-mm-pos]');
  }

  // ---------------------------------------------------------------- inspector (plain language)
  const cell = (k: string) => root.querySelector<HTMLElement>(`[data-ins="${k}"]`)!;
  const handText = (h: EgoEvent['left_hand']) => {
    if (!h || h.visible === false) return 'not visible';
    const parts = [
      h.verb,
      h.object,
      h.target ? `→ ${h.target}` : '',
      h.contact_type ? `(${h.contact_type})` : '',
    ];
    return parts.filter(Boolean).join(' ') || '—';
  };
  function renderRows(e: EgoEvent | null) {
    rows.hidden = !e;
    if (!e) return;
    cell('step').textContent = e.task_step.replaceAll('_', ' ');
    cell('left').textContent = handText(e.left_hand);
    cell('right').textContent = handText(e.right_hand);
    cell('together').textContent = e.coordination || '—';
    cell('tool').textContent = e.tool_in_use || '—';
  }

  function onFrame(frame: number, c: Clip) {
    const m = c.meta;
    const ms = absMs(m, frame);
    timeEl.textContent = `${fmtTime(ms)} · frame ${(m.excerpt.start_frame + frame).toLocaleString('en-US')}`;
    placePlayhead(frame);
    if (mmPos) mmPos.style.left = `${(ms / m.excerpt.full_ms) * 100}%`;

    const e = eventAt(c, frame);
    const w = windowAt(c, frame);
    if (e !== curEvent) {
      curEvent = e;
      timeline.querySelectorAll('.tl-e.is-current').forEach((n) => n.classList.remove('is-current'));
      if (e) timeline.querySelector(`.tl-e[data-event="${e.event_idx}"]`)?.classList.add('is-current');
      now.textContent = e ? e.action_caption : (w?.caption ?? '');
      renderRows(e);
    }
    if (w !== curWindow) {
      curWindow = w;
      timeline.querySelectorAll('.tl-w.is-current').forEach((n) => n.classList.remove('is-current'));
      if (w) timeline.querySelector(`.tl-w[data-window="${w.window_idx}"]`)?.classList.add('is-current');
      if (!e) now.textContent = w?.caption ?? '';
    }
    const idx = e ? m.events.indexOf(e) + 1 : 0;
    head.textContent = `${m.clip} · ${fmtTime(ms)} · ${e ? `event ${e.event_idx} (${idx} of ${m.events.length} here)` : 'between events'}`;
  }
  player.onFrame(onFrame);

  // ---------------------------------------------------------------- controls
  const syncPlay = () => {
    const playing = player.playing;
    playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    playBtn.querySelector<HTMLElement>('[data-icon-play]')!.hidden = playing;
    playBtn.querySelector<HTMLElement>('[data-icon-pause]')!.hidden = !playing;
  };
  player.video.addEventListener('play', syncPlay, { signal });
  player.video.addEventListener('pause', syncPlay, { signal });
  player.video.addEventListener('ended', syncPlay, { signal });

  root.addEventListener(
    'click',
    (ev) => {
      const t = ev.target as HTMLElement;
      const clipBtn = t.closest<HTMLButtonElement>('[data-clip]');
      if (clipBtn?.dataset.clip) {
        open(clipBtn.dataset.clip);
        history.replaceState(history.state, '', `#explore=${clipBtn.dataset.clip}`);
        return;
      }
      if (t.closest('[data-ex-play]')) {
        if (!clip) open(root.dataset.initial as string, { play: true });
        else player.toggle();
        return;
      }
      const stepBtn = t.closest<HTMLElement>('[data-ex-step]');
      if (stepBtn) {
        player.step(Number(stepBtn.dataset.exStep));
        return;
      }
      const rateBtn = t.closest<HTMLElement>('[data-ex-rate]');
      if (rateBtn) {
        player.setRate(Number(rateBtn.dataset.exRate));
        root
          .querySelectorAll('[data-ex-rate]')
          .forEach((b) => b.setAttribute('aria-pressed', String(b === rateBtn)));
        return;
      }
      const seg = t.closest<HTMLElement>('[data-seek]');
      if (seg && clip) {
        player.pause();
        player.seekMs(Number(seg.dataset.seek) - clip.meta.excerpt.start_ms + 40);
        return;
      }
      const track = t.closest<HTMLElement>('[data-track]');
      if (track && clip) {
        const r = track.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
        player.seekMs(p * (clip.meta.excerpt.end_ms - clip.meta.excerpt.start_ms));
      }
    },
    { signal },
  );

  root.addEventListener(
    'change',
    (ev) => {
      const input = (ev.target as HTMLElement).closest<HTMLInputElement>('[data-ex-overlay]');
      if (input) player.setOverlay({ [input.dataset.exOverlay as string]: input.checked });
    },
    { signal },
  );

  stage.addEventListener(
    'keydown',
    (ev) => {
      if (!clip) return;
      const k = ev.key;
      if (k === ' ' || k === 'k') player.toggle();
      else if (k === 'ArrowLeft' || k === ',') player.step(-1);
      else if (k === 'ArrowRight' || k === '.') player.step(1);
      else if (k === '[') player.setRate(0.5);
      else if (k === ']') player.setRate(1);
      else return;
      ev.preventDefault();
    },
    { signal },
  );
  stage.addEventListener('click', () => clip && player.toggle(), { signal });

  window.addEventListener('resize', () => placePlayhead(player.frame), { signal, passive: true });

  // ---------------------------------------------------------------- deep links: #explore=GX010073&t=124.2
  const parse = (hash: string) => {
    const q = new URLSearchParams(hash.replace(/^#/, ''));
    const id = q.get('explore');
    if (!id || !root.querySelector(`[data-clip="${id}"]`)) return null;
    const t = Number(q.get('t'));
    return { id, absMs: Number.isFinite(t) && q.has('t') ? t * 1000 : undefined };
  };
  document.addEventListener(
    'click',
    (ev) => {
      const a = (ev.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#explore="]');
      if (!a) return;
      const link = parse(a.getAttribute('href') ?? '');
      if (!link) return;
      ev.preventDefault();
      history.replaceState(history.state, '', a.getAttribute('href'));
      open(link.id, { absMs: link.absMs, scroll: true });
    },
    { signal },
  );

  const fromUrl = parse(location.hash);
  if (fromUrl) {
    open(fromUrl.id, { absMs: fromUrl.absMs, scroll: true });
  } else {
    // Load the default clip only when the explorer comes near the viewport.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        if (!clip) open(root.dataset.initial as string);
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(root);
    signal.addEventListener('abort', () => io.disconnect());
  }

  syncPlay();
  signal.addEventListener('abort', () => {
    player.destroy();
  });
});

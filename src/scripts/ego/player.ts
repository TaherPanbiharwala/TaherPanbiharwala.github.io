import { cssVar } from '../lifecycle';
import { BASE, type Clip, HAND_CONNECTIONS, frameAtMs, handAt, loadClip } from './data';

export interface OverlayOpts {
  landmarks: boolean;
  skeleton: boolean;
  labels: boolean;
}

type FrameListener = (frame: number, clip: Clip) => void;

/**
 * A muted <video> with a canvas on top that redraws the published MediaPipe landmarks for the exact frame
 * on screen. Frame sync uses requestVideoFrameCallback (falls back to rAF), so the overlay never drifts.
 *
 * Markup: a stage element containing a <video> and a <canvas>, sized by CSS from --ar (aspect ratio).
 */
export class EgoPlayer {
  readonly video: HTMLVideoElement;
  readonly canvas: HTMLCanvasElement;
  clip: Clip | null = null;
  frame = 0;
  overlay: OverlayOpts;

  private readonly ctx: CanvasRenderingContext2D;
  private readonly stage: HTMLElement;
  private readonly listeners = new Set<FrameListener>();
  private readonly colors: { left: string; right: string };
  private readonly ro: ResizeObserver;
  private dpr = 1;
  private rvfc = 0;
  private raf = 0;
  private token = 0;
  private disposed = false;

  constructor(stage: HTMLElement, overlay: OverlayOpts) {
    this.stage = stage;
    this.video = stage.querySelector('video') as HTMLVideoElement;
    this.canvas = stage.querySelector('canvas') as HTMLCanvasElement;
    this.ctx = this.canvas.getContext('2d') as CanvasRenderingContext2D;
    this.overlay = { ...overlay };
    this.colors = {
      left: cssVar('--hand-left-bright') || '#3ee89e',
      right: cssVar('--hand-right-bright') || '#ff6fc8',
    };
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(stage);
    this.video.addEventListener('play', this.onPlay);
    this.video.addEventListener('seeked', this.onSettle);
    this.video.addEventListener('pause', this.onSettle);
    this.video.addEventListener('loadeddata', this.onSettle);
  }

  /** Load a clip (meta + landmarks + video). Later calls win if several overlap. */
  async load(id: string, opts: { startMs?: number; autoplay?: boolean } = {}): Promise<Clip | null> {
    const token = ++this.token;
    const clip = await loadClip(id);
    if (token !== this.token || this.disposed) return null;

    this.clip = clip;
    this.frame = 0;
    const m = clip.meta;
    this.stage.style.setProperty('--ar', `${m.width} / ${m.height}`);
    this.stage.dataset.clip = id;
    const src = `${BASE}/${id}/video.mp4`;
    if (!this.video.currentSrc.endsWith(src)) {
      this.video.poster = `${BASE}/${id}/poster.jpg`;
      this.video.src = src;
      this.video.load();
    }
    this.resize();
    this.emit();

    if (this.video.readyState < 1) {
      await new Promise<void>((res) =>
        this.video.addEventListener('loadedmetadata', () => res(), { once: true }),
      );
      if (token !== this.token || this.disposed) return null;
    }
    if (opts.startMs) this.seekMs(opts.startMs);
    if (opts.autoplay) this.play();
    return clip;
  }

  onFrame(fn: FrameListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  get playing(): boolean {
    return !this.video.paused && !this.video.ended;
  }

  play(): void {
    this.video.play().catch(() => {
      /* autoplay refused (e.g. data saver): stay on the poster */
    });
  }

  pause(): void {
    this.video.pause();
  }

  toggle(): void {
    if (this.playing) this.pause();
    else this.play();
  }

  setRate(rate: number): void {
    this.video.playbackRate = rate;
  }

  /** Jump to an excerpt frame; the overlay updates immediately, the video catches up. */
  seekFrame(i: number): void {
    if (!this.clip) return;
    const m = this.clip.meta;
    const f = Math.min(m.frames - 1, Math.max(0, Math.round(i)));
    this.frame = f;
    this.video.currentTime = (m.t[f] + 2) / 1000; // a hair inside the frame
    this.draw();
    this.emit();
  }

  /** Jump to a time relative to the excerpt start. */
  seekMs(ms: number): void {
    if (this.clip) this.seekFrame(frameAtMs(this.clip.meta, ms));
  }

  step(delta: number): void {
    this.pause();
    this.seekFrame(this.frame + delta);
  }

  setOverlay(patch: Partial<OverlayOpts>): void {
    Object.assign(this.overlay, patch);
    this.draw();
  }

  destroy(): void {
    this.disposed = true;
    this.ro.disconnect();
    cancelAnimationFrame(this.raf);
    if (this.rvfc && 'cancelVideoFrameCallback' in this.video) this.video.cancelVideoFrameCallback(this.rvfc);
    this.video.removeEventListener('play', this.onPlay);
    this.video.removeEventListener('seeked', this.onSettle);
    this.video.removeEventListener('pause', this.onSettle);
    this.video.removeEventListener('loadeddata', this.onSettle);
    this.video.pause();
    this.listeners.clear();
  }

  // ---------------------------------------------------------------- internals
  private onPlay = (): void => {
    if ('requestVideoFrameCallback' in this.video) {
      if (this.rvfc) this.video.cancelVideoFrameCallback(this.rvfc);
      const tick = (_now: number, md: VideoFrameCallbackMetadata) => {
        this.fromTime(md.mediaTime * 1000);
        if (!this.video.paused && !this.disposed) this.rvfc = this.video.requestVideoFrameCallback(tick);
      };
      this.rvfc = this.video.requestVideoFrameCallback(tick);
    } else {
      cancelAnimationFrame(this.raf);
      const tick = () => {
        this.fromTime(this.video.currentTime * 1000);
        if (!this.video.paused && !this.disposed) this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }
  };

  private onSettle = (): void => {
    this.fromTime(this.video.currentTime * 1000, true);
  };

  private fromTime(ms: number, force = false): void {
    if (!this.clip) return;
    const f = frameAtMs(this.clip.meta, ms);
    if (f === this.frame && !force) return;
    this.frame = f;
    this.draw();
    this.emit();
  }

  private emit(): void {
    if (!this.clip) return;
    for (const fn of this.listeners) fn(this.frame, this.clip);
  }

  private resize(): void {
    const r = this.stage.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * this.dpr));
    const h = Math.max(1, Math.round(r.height * this.dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.draw();
  }

  draw(): void {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const clip = this.clip;
    if (!clip) return;
    const W = canvas.width;
    const H = canvas.height;
    const d = this.dpr * Math.min(1.25, Math.max(0.7, W / this.dpr / 720));

    for (const slot of [0, 1] as const) {
      const pts = handAt(clip, this.frame, slot);
      if (!pts) continue;
      const color = slot === 0 ? this.colors.left : this.colors.right;
      const x = (i: number) => pts[i * 3] * W;
      const y = (i: number) => pts[i * 3 + 1] * H;

      if (this.overlay.skeleton) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const path = () => {
          ctx.beginPath();
          for (const [a, b] of HAND_CONNECTIONS) {
            ctx.moveTo(x(a), y(a));
            ctx.lineTo(x(b), y(b));
          }
        };
        path();
        ctx.strokeStyle = 'rgba(6, 8, 10, 0.5)';
        ctx.lineWidth = 4.4 * d;
        ctx.stroke();
        path();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.1 * d;
        ctx.stroke();
      }

      if (this.overlay.landmarks) {
        for (let i = 0; i < 21; i++) {
          ctx.beginPath();
          ctx.arc(x(i), y(i), (i === 0 ? 3.8 : 2.7) * d, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.lineWidth = 1.2 * d;
          ctx.strokeStyle = 'rgba(6, 8, 10, 0.65)';
          ctx.stroke();
        }
      }

      if (this.overlay.labels) {
        const text = slot === 0 ? 'L' : 'R';
        ctx.font = `600 ${11 * d}px "Geist Mono Variable", ui-monospace, monospace`;
        const tw = ctx.measureText(text).width;
        const bx = Math.min(W - tw - 14 * d, Math.max(2 * d, x(0) - tw / 2 - 6 * d));
        const by = Math.min(H - 20 * d, y(0) + 9 * d);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw + 12 * d, 17 * d, 5 * d);
        ctx.fill();
        ctx.fillStyle = '#0c0e11';
        ctx.fillText(text, bx + 6 * d, by + 12.5 * d);
      }
    }
  }
}

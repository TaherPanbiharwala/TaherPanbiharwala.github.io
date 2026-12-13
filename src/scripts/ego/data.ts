/**
 * Types and loaders for the per-clip assets written by tools/prepare_egoannotate.py
 * (public/data/egoannotate/<clip>/meta.json + hands.bin).
 */

export interface HandState {
  verb: string | null;
  object: string | null;
  target: string | null;
  contact_type: string | null;
  visible: boolean;
  caption: string | null;
}

/** One atomic action event, exactly as published in annotations/<clip>/captions.json. */
export interface EgoEvent {
  task_step: string;
  action_caption: string;
  left_hand: HandState;
  right_hand: HandState;
  tool_in_use: string;
  coordination: string;
  handover_event: boolean;
  scene: Record<string, unknown>;
  source_schema_ok: boolean;
  source_window_indices: number[];
  source_actions: { window_idx: number; action_idx: number }[];
  event_idx: number;
  segment_id: number;
  start_ms: number;
  end_ms: number;
}

/** One six-second caption window ("activity observation"), as published. */
export interface EgoWindow {
  window_idx: number;
  caption: string;
  segment_id: number;
  start_ms: number;
  end_ms: number;
  end_clamped_to_segment?: boolean;
}

export type Runs = [first: number, last: number, id: number][];

export interface ClipMeta {
  clip: string;
  activity: string;
  group: string;
  fps: number;
  frames: number;
  width: number;
  height: number;
  scale: number;
  missing: number;
  /** ms from the excerpt's first frame, one entry per frame */
  t: number[];
  excerpt: {
    start_frame: number;
    start_ms: number;
    end_ms: number;
    full_frames: number;
    full_ms: number;
    whole: boolean;
  };
  summary: string;
  steps: string[];
  model: string;
  detector: string;
  merge_policy: Record<string, unknown>;
  windows: EgoWindow[];
  events: EgoEvent[];
  /** every event of the full clip: [start_ms, end_ms, task_step, event_idx] */
  minimap: [number, number, string, number][];
  tracks: { left: Runs; right: Runs };
  conf: { left: (number | null)[]; right: (number | null)[] };
  present?: number[];
  provenance: Record<string, string | number>;
}

export interface Clip {
  meta: ClipMeta;
  /** frames x 2 slots x 63 values; NaN where the hand is missing */
  hands: Float32Array;
}

export const BASE = '/data/egoannotate';
const cache = new Map<string, Promise<Clip>>();

async function get(url: string): Promise<Response> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}

export function loadClip(id: string): Promise<Clip> {
  let pending = cache.get(id);
  if (!pending) {
    pending = (async () => {
      const [meta, buf] = await Promise.all([
        get(`${BASE}/${id}/meta.json`).then((r) => r.json() as Promise<ClipMeta>),
        get(`${BASE}/${id}/hands.bin`).then((r) => r.arrayBuffer()),
      ]);
      const view = new DataView(buf);
      const hands = new Float32Array(buf.byteLength / 2);
      for (let i = 0; i < hands.length; i++) {
        const v = view.getInt16(i * 2, true);
        hands[i] = v === meta.missing ? Number.NaN : v / meta.scale;
      }
      return { meta, hands };
    })();
    cache.set(id, pending);
    pending.catch(() => cache.delete(id));
  }
  return pending;
}

/** The 63 values (21 x, y, z) of one hand slot in one frame, or null when that hand is missing. */
export function handAt(clip: Clip, frame: number, slot: 0 | 1): Float32Array | null {
  const off = (frame * 2 + slot) * 63;
  const pts = clip.hands.subarray(off, off + 63);
  return Number.isNaN(pts[0]) ? null : pts;
}

/** Frame shown at `ms` (relative to the excerpt). Tolerates the ±1 ms rounding in published timestamps. */
export function frameAtMs(meta: ClipMeta, ms: number): number {
  const t = meta.t;
  const target = ms + 500 / meta.fps; // half a frame
  let lo = 0;
  let hi = t.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (t[mid] <= target) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** Absolute clip time (ms) of an excerpt frame. */
export const absMs = (meta: ClipMeta, frame: number): number => meta.excerpt.start_ms + meta.t[frame];

export function eventAt(clip: Clip, frame: number): EgoEvent | null {
  const ms = absMs(clip.meta, frame);
  let hit: EgoEvent | null = null;
  for (const e of clip.meta.events) if (e.start_ms <= ms && ms < e.end_ms) hit = e;
  return hit;
}

export function windowAt(clip: Clip, frame: number): EgoWindow | null {
  const ms = absMs(clip.meta, frame);
  return clip.meta.windows.find((w) => w.start_ms <= ms && ms < w.end_ms) ?? null;
}

/** MediaPipe hand skeleton. */
export const HAND_CONNECTIONS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20],
];

export const fmtTime = (ms: number): string => {
  const s = Math.max(0, ms) / 1000;
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${(s - m * 60).toFixed(1).padStart(4, '0')}`;
};

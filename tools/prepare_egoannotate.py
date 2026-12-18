"""Prepare every EgoAnnotate asset the microsite needs, from the public v1 release on Hugging Face.

Run with:  npm run data:ego

Downloads are cached in .tooling/downloads (stdlib + certifi only); nothing is written outside the project.
Long videos are never downloaded whole: ffmpeg reads just the excerpt it needs straight from the dataset URL.

Writes
  public/data/egoannotate/<clip>/  video.mp4  excerpt (whole clip if <= 20 s, else 18 s = three caption windows),
                                              960 px, muted, H.264, faststart; frame 0 is exactly hands frame `start_frame`
                                   poster.jpg first frame (960 px) · thumb.jpg (320 px, gallery)
                                   hands.bin  Int16 LE: frames x 2 slots (left, right) x 21 landmarks x (x, y, z) * SCALE;
                                              a missing hand is MISSING in all 63 values
                                   meta.json  timing, excerpt, verbatim windows + events, minimap, tracks, confidence,
                                              provenance hashes
  public/data/egoannotate/eval/    4 stills for the "grade MediaPipe yourself" game
  public/data/egoannotate/rigs/    3 short rig-comparison loops + posters
  src/data/egoannotate/            clips.json · stats.json · eval-frames.json · files.json
  src/data/hand-glyph.json         one real MediaPipe frame for the project-card glyph
"""

from __future__ import annotations

import json
import math
import shutil
import ssl
import subprocess
import sys
import urllib.request
from array import array
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DL = ROOT / ".tooling" / "downloads" / "egoannotate"
RIG_DL = ROOT / ".tooling" / "downloads" / "rigs"
CACHE = ROOT / ".tooling" / "cache" / "egoannotate"
PUB = ROOT / "public" / "data" / "egoannotate"
DATA = ROOT / "src" / "data" / "egoannotate"
GLYPH = ROOT / "src" / "data" / "hand-glyph.json"

REPO = "TaherPanbiharwala/EgoAnnotate"
BASE = f"https://huggingface.co/datasets/{REPO}/resolve/main"
TREE_API = f"https://huggingface.co/api/datasets/{REPO}/tree/main?recursive=true"

FPS_NUM, FPS_DEN = 30000, 1001  # every v1 clean video is normalised to 29.97 fps
SCALE = 10000
MISSING = -32768
WINDOW_MS = 6000
EXCERPT_MS = 18000  # three caption windows
WHOLE_IF_UNDER_MS = 20500
EXCERPT_START_MS = {"GX010073": 114000}  # keeps the merged slice_cucumber event (windows 20-21) in view
GLYPH_CLIP = "GX010079"

# What the v1 release must add up to (checked against your deck); a data change fails the run loudly.
EXPECTED = {"clips": 13, "frames": 30287, "windows": 174, "events": 248, "labels": 130}

# Activity names and groups, as on the "248 atomic action events across 13 activities" slide. Gallery order.
ACTIVITIES: dict[str, tuple[str, str]] = {
    "GX010077": ("Cutting watermelon", "Kitchen prep"),
    "GX010059": ("Plucking herb leaves", "Kitchen prep"),
    "GX010073": ("Peeling and slicing cucumber", "Kitchen prep"),
    "GX010072": ("Onion and cucumber prep", "Kitchen prep"),
    "GX010078": ("Peeling and slicing melon", "Kitchen prep"),
    "GX010075": ("Slicing tomato", "Kitchen prep"),
    "GX010076": ("Slicing watermelon", "Kitchen prep"),
    "GX010063": ("Sorting plastic sticks", "Sorting"),
    "GX010082": ("Pouring into a cup", "Pouring and transfer"),
    "GX010084": ("Pouring from a pitcher", "Pouring and transfer"),
    "GX010087": ("Transferring food to a container", "Pouring and transfer"),
    "GX010081": ("Folding jeans", "Folding laundry"),
    "GX010079": ("Folding a shirt", "Folding laundry"),
}
GROUPS = ["Kitchen prep", "Sorting", "Pouring and transfer", "Folding laundry"]

# The four frames from the "Where MediaPipe gets it right and wrong" slide, with the grade given there.
EVAL_FRAMES = [
    ("GX010078", 1555, "ok", "Both hands found, each on the right side, with a clean skeleton."),
    ("GX010075", 1232, "wrong-side", "Both hands found, but left and right are swapped."),
    ("GX010077", 157, "poor-skeleton", "Both hands found, but the fingers around the knife are wrong."),
    ("GX010063", 1239, "missed", "The left hand is buried under the sticks it holds, so MediaPipe never finds it."),
]

# Rig comparison loops: (kind, source, start seconds, duration seconds).
RIGS = [
    ("gopro-head", ("hf", "GX010077", 11.0, 8.0)),
    ("iphone-head", ("file", "IMG_0765-00m12s-00m20s-muted.mp4", 0.0, 8.0)),
    ("iphone-chest", ("file", "IMG_0759-frames-125-300-muted.mp4", 0.0, 5.9)),
]

try:  # python.org builds on macOS ship without root certificates; use the venv's certifi bundle.
    import certifi

    SSL_CTX = ssl.create_default_context(cafile=certifi.where())
except ImportError:
    SSL_CTX = ssl.create_default_context()


# ---------------------------------------------------------------- io helpers
def http(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "portfolio-prep"})
    with urllib.request.urlopen(req, context=SSL_CTX, timeout=120) as r:
        return r.read()


def fetch(url: str, dest: Path) -> Path:
    """Download once into .tooling/downloads; later runs reuse the file."""
    if dest.exists() and dest.stat().st_size > 0:
        return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    print(f"  downloading {url.rsplit('/main/', 1)[-1]}")
    req = urllib.request.Request(url, headers={"User-Agent": "portfolio-prep"})
    with urllib.request.urlopen(req, context=SSL_CTX, timeout=300) as r, open(tmp, "wb") as f:
        shutil.copyfileobj(r, f, length=1 << 20)
    tmp.rename(dest)
    return dest


def fetch_json(remote: str, dest: Path):
    return json.loads(fetch(f"{BASE}/{remote}", dest).read_text())


def write_json(path: Path, obj, pretty: bool = False) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(obj, indent=1 if pretty else None, separators=None if pretty else (",", ":"), ensure_ascii=False)
    path.write_text(text + "\n")


def ffmpeg(*args: str) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def probe(video: Path | str) -> dict:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height,nb_frames", "-of", "json", str(video)],
        check=True, capture_output=True, text=True,
    ).stdout
    s = json.loads(out)["streams"][0]
    return {"width": s["width"], "height": s["height"], "frames": int(s.get("nb_frames") or 0)}


def fresh(key: str, params: dict, outputs: list[Path]) -> bool:
    """True when `outputs` exist and were made with exactly `params` (skips slow re-encodes)."""
    stamp = CACHE / f"{key}.json"
    return all(p.exists() for p in outputs) and stamp.exists() and json.loads(stamp.read_text()) == params


def mark(key: str, params: dict) -> None:
    write_json(CACHE / f"{key}.json", params)


def frame_ms(i: float) -> float:
    return i * 1000 * FPS_DEN / FPS_NUM


def seek_s(frame: int) -> float:
    """Seek target a quarter-frame early, so `frame` is the first frame at or after it despite float rounding."""
    return max(0.0, (frame - 0.25) * FPS_DEN / FPS_NUM)


def video_source(clip: str) -> str:
    local = DL / clip / "video.mp4"  # earlier runs downloaded a few clean videos whole; reuse them
    return str(local) if local.exists() else f"{BASE}/videos/{clip}.mp4"


# ---------------------------------------------------------------- per-frame packing
def pack_hands(frames: list[dict]) -> bytes:
    data = array("h")
    for fr in frames:
        for side in ("left_landmarks", "right_landmarks"):
            pts = fr.get(side)
            if pts and len(pts) == 63:
                data.extend(max(-32767, min(32767, int(round(v * SCALE)))) for v in pts)
            else:
                data.extend([MISSING] * 63)
    if sys.byteorder != "little":
        data.byteswap()
    return data.tobytes()


def runs(ids: list) -> list[list]:
    """Run-length encode track ids: [[first_frame, last_frame, id], ...] for non-null runs."""
    out: list[list] = []
    for i, v in enumerate(ids):
        if v is None:
            continue
        if out and out[-1][2] == v and out[-1][1] == i - 1:
            out[-1][1] = i
        else:
            out.append([i, i, v])
    return out


def pick_excerpt(clip: str, n_frames: int, events: list[dict]) -> tuple[int, int]:
    """(start_frame, frame_count). Whole clip when short; else the densest window-aligned 18 s."""
    dur = frame_ms(n_frames)
    if dur <= WHOLE_IF_UNDER_MS:
        return 0, n_frames
    if clip in EXCERPT_START_MS:
        start = EXCERPT_START_MS[clip]
    else:
        best: tuple[int, int] | None = None
        k = 0
        while k * WINDOW_MS + EXCERPT_MS <= dur + 1:
            s = k * WINDOW_MS
            score = sum(1 for e in events if s <= e["start_ms"] < s + EXCERPT_MS)
            if best is None or score > best[0]:
                best = (score, s)
            k += 1
        start = best[1] if best else 0
    f0 = math.ceil(start / frame_ms(1) - 1e-6)
    f1 = min(n_frames, math.ceil((start + EXCERPT_MS) / frame_ms(1) - 1e-6))
    return f0, f1 - f0


# ---------------------------------------------------------------- per clip
def prepare_clip(clip: str, keep_frames: set[int]) -> dict:
    name, group = ACTIVITIES[clip]
    print(f"{clip}  {name}")
    manifest = fetch_json(f"manifests/{clip}.json", DL / clip / "manifest.json")
    caps = fetch_json(f"annotations/{clip}/captions.json", DL / clip / "captions.json")
    hands = fetch_json(f"annotations/{clip}/hands.json", DL / clip / "hands.json")

    all_frames: list[dict] = hands["frames"]
    n_full = manifest["media"]["video"]["n_frames"]
    if len(all_frames) != n_full:
        raise SystemExit(f"{clip}: {len(all_frames)} hand records but {n_full} video frames")
    segs = caps["segments"]
    events_all = [e for s in segs for e in s["events"]]
    windows_all = [w for s in segs for w in s["activity_observations"]]

    f0, n = pick_excerpt(clip, n_full, events_all)
    frames = all_frames[f0 : f0 + n]
    if any(fr["frame_idx"] != f0 + i for i, fr in enumerate(frames)):
        raise SystemExit(f"{clip}: hand records are not consecutive from frame {f0}")

    out = PUB / clip
    out.mkdir(parents=True, exist_ok=True)
    video, poster, thumb = out / "video.mp4", out / "poster.jpg", out / "thumb.jpg"
    params = {"src_sha": manifest["media"]["clean_video"]["sha256"], "f0": f0, "n": n, "w": 960, "crf": 28, "v": 2}
    if not fresh(f"clip-{clip}", params, [video, poster, thumb]):
        print(f"  encoding frames {f0}-{f0 + n - 1}")
        ffmpeg("-ss", f"{seek_s(f0):.4f}", "-i", video_source(clip), "-frames:v", str(n), "-an",
               "-vf", "setpts=PTS-STARTPTS,scale=960:-2", "-c:v", "libx264", "-preset", "slow", "-crf", "28",
               "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(video))
        ffmpeg("-i", str(video), "-frames:v", "1", "-q:v", "4", str(poster))
        ffmpeg("-i", str(video), "-frames:v", "1", "-vf", "scale=320:-2", "-q:v", "5", str(thumb))
        mark(f"clip-{clip}", params)
    size = probe(video)
    if size["frames"] and size["frames"] != n:
        raise SystemExit(f"{clip}: encoded {size['frames']} frames, expected {n}")

    (out / "hands.bin").write_bytes(pack_hands(frames))

    ex0 = frames[0]["timestamp_ms"]
    ex1 = round(ex0 + frame_ms(n))
    present_mismatch = sum(
        1 for fr in frames
        if fr["hands_present"] != (fr["left_landmarks"] is not None) + (fr["right_landmarks"] is not None)
    )
    meta = {
        "clip": clip,
        "activity": name,
        "group": group,
        "fps": round(FPS_NUM / FPS_DEN, 5),
        "frames": n,
        "width": size["width"],
        "height": size["height"],
        "scale": SCALE,
        "missing": MISSING,
        "t": [fr["timestamp_ms"] - ex0 for fr in frames],
        "excerpt": {
            "start_frame": f0,
            "start_ms": ex0,
            "end_ms": ex1,
            "full_frames": n_full,
            "full_ms": round(manifest["media"]["video"]["duration_sec"] * 1000),
            "whole": f0 == 0 and n == n_full,
        },
        "summary": segs[0]["summary"]["text"],
        "steps": [s for seg in segs for s in seg["summary"]["steps"]],
        "model": caps.get("model_id"),
        "detector": frames[0].get("detector_version"),
        "merge_policy": segs[0].get("merge_policy"),
        # verbatim records from captions.json, so the inspector shows exactly what was published
        "windows": [w for w in windows_all if w["end_ms"] > ex0 and w["start_ms"] < ex1],
        "events": [e for e in events_all if e["end_ms"] > ex0 and e["start_ms"] < ex1],
        "minimap": [[e["start_ms"], e["end_ms"], e["task_step"], e["event_idx"]] for e in events_all],
        "tracks": {s: runs([fr[f"{s}_track_id"] for fr in frames]) for s in ("left", "right")},
        "conf": {
            s: [None if fr[f"{s}_confidence"] is None else round(fr[f"{s}_confidence"], 3) for fr in frames]
            for s in ("left", "right")
        },
        "provenance": {
            "clean_video_sha256": manifest["media"]["clean_video"]["sha256"],
            "hands_json_sha256": manifest["annotations"]["hands_json"]["sha256"],
            "captions_json_sha256": manifest["annotations"]["captions_json"]["sha256"],
            "source_fps": round(manifest["curation"]["source_to_output_normalization"]["source_fps"], 2),
            "output_fps": round(manifest["curation"]["source_to_output_normalization"]["output_fps"], 3),
        },
    }
    if present_mismatch:
        meta["present"] = [fr["hands_present"] for fr in frames]
    write_json(out / "meta.json", meta)

    if clip == GLYPH_CLIP:
        write_glyph(all_frames, size)

    kb = {p.name: round(p.stat().st_size / 1024) for p in sorted(out.iterdir())}
    print(f"  excerpt {ex0 / 1000:.1f}-{ex1 / 1000:.1f} s of {n_full / 29.97:.1f} s · {len(meta['events'])} events · {kb}")

    return {
        "id": clip,
        "activity": name,
        "group": group,
        "manifest": manifest,
        "events_all": events_all,
        "windows_all": windows_all,
        "excerpt": (ex0, ex1),
        "summary": segs[0]["summary"]["text"],
        "model": caps.get("model_id"),
        "detector": frames[0].get("detector_version"),
        "kept_frames": {f: all_frames[f] for f in keep_frames},
        "whole": meta["excerpt"]["whole"],
        "excerpt_events": len(meta["events"]),
        "steps": len(meta["steps"]),
        "open_hand": best_open_hand(clip, all_frames, size["width"] / size["height"]),
        "aspect": size["width"] / size["height"],
    }


def write_glyph(frames: list[dict], size: dict) -> None:
    both = [f for f in frames if f.get("left_landmarks") and f.get("right_landmarks")]
    pick = both[len(both) // 2]
    hands = {}
    for side in ("left", "right"):
        pts = pick[f"{side}_landmarks"]
        hands[side] = [[round(pts[i], 4), round(pts[i + 1], 4)] for i in range(0, 63, 3)]
    write_json(
        GLYPH,
        {"clip": GLYPH_CLIP, "frame": pick["frame_idx"], "aspect": round(size["width"] / size["height"], 4), "hands": hands},
        pretty=True,
    )



def open_hand_score(pts: list[float], conf: float | None, aspect: float) -> float:
    """How clearly a hand reads as a hand: wide spread, extended fingers, separated fingertips, decent size."""
    if not pts or conf is None or conf < 0.9:
        return -1.0
    P = [(pts[i] * aspect, pts[i + 1]) for i in range(0, 63, 3)]
    d = lambda a, b: math.dist(P[a], P[b])  # noqa: E731
    palm = d(0, 9)
    if palm < 0.07:
        return -1.0
    ext = sum(d(m, t) for m, t in ((5, 8), (9, 12), (13, 16), (17, 20))) / 4 / palm
    tips = [4, 8, 12, 16, 20]
    sep = min(d(a, b) for i, a in enumerate(tips) for b in tips[i + 1 :]) / palm
    return d(4, 20) / palm + ext + 2 * sep


def best_open_hand(clip: str, frames: list[dict], aspect: float) -> dict | None:
    best = None
    for fr in frames[::3]:
        for side in ("left", "right"):
            s = open_hand_score(fr[f"{side}_landmarks"], fr[f"{side}_confidence"], aspect)
            if s > 0 and (best is None or s > best["score"]):
                best = {"score": s, "clip": clip, "frame": fr["frame_idx"], "side": side,
                        "pts": fr[f"{side}_landmarks"], "conf": fr[f"{side}_confidence"]}
    return best


def write_keypoints(best: dict, aspect: float) -> None:
    """The clearest open hand in the release, at full precision (x, y, z), for the 21-keypoint diagram."""
    pts = best["pts"]
    write_json(
        DATA / "keypoints.json",
        {
            "clip": best["clip"],
            "frame": best["frame"],
            "side": best["side"],
            "aspect": round(aspect, 4),
            "confidence": round(best["conf"], 4),
            "points": [[round(pts[i], 5), round(pts[i + 1], 5), round(pts[i + 2], 6)] for i in range(0, 63, 3)],
        },
        pretty=True,
    )


# ---------------------------------------------------------------- dataset-wide outputs
def in_excerpt(clip: dict, e: dict) -> bool:
    ex0, ex1 = clip["excerpt"]
    return e["start_ms"] >= ex0 and e["start_ms"] < ex1 - 500


def example(clips: list[dict], test) -> dict | None:
    """First event (gallery order) inside its clip's excerpt that passes `test` -> deep-link target."""
    for c in clips:
        for e in c["events_all"]:
            if in_excerpt(c, e) and test(e):
                return {"clip": c["id"], "t": round(e["start_ms"] / 1000 + 0.15, 2), "label": e["task_step"]}
    return None


def build_stats(clips: list[dict], release_bytes: int) -> dict:
    events = [e for c in clips for e in c["events_all"]]
    labels = {e["task_step"] for e in events}
    totals = {
        "clips": len(clips),
        "frames": sum(c["manifest"]["media"]["video"]["n_frames"] for c in clips),
        "duration_s": round(sum(c["manifest"]["media"]["video"]["duration_sec"] for c in clips), 1),
        "windows": sum(len(c["windows_all"]) for c in clips),
        "events": len(events),
        "labels": len(labels),
        "hand_states": len(events) * 2,
        "steps": sum(c["steps"] for c in clips),
        "merged_events": sum(1 for e in events if len(e["source_window_indices"]) > 1),
        "handovers": sum(1 for e in events if e["handover_event"]),
    }
    totals["minutes"] = round(totals["duration_s"] / 60, 1)

    coord_order = ["supporting", "coordinated", "independent", "none"]
    coord = Counter(e["coordination"] for e in events)
    contact = Counter(e[h].get("contact_type") for e in events for h in ("left_hand", "right_hand"))
    tools = Counter(e["tool_in_use"] for e in events)
    verbs = Counter(e[h].get("verb") for e in events for h in ("left_hand", "right_hand") if e[h].get("verb"))

    def share(n: int, total: int) -> float:
        return round(100 * n / total, 1)

    merged = [(c, e) for c in clips for e in c["events_all"] if len(e["source_window_indices"]) > 1]
    merge_demo = None
    for c, e in merged:
        if c["id"] == "GX010073":
            wins = [w for w in c["windows_all"] if w["window_idx"] in e["source_window_indices"]]
            merge_demo = {"clip": c["id"], "activity": c["activity"], "event": e, "windows": wins}

    # Real records for the three-layer caption explainer: one window and one tool-using event from the hero clip.
    hero = clips[0]
    ex_window = next(w for w in hero["windows_all"] if w["start_ms"] >= hero["excerpt"][0])
    ex_event = next(
        e for e in hero["events_all"]
        if in_excerpt(hero, e) and e["tool_in_use"] != "none"
        and e["left_hand"].get("visible") and e["right_hand"].get("visible")
    )

    return {
        "model": clips[0]["model"],
        "detector": clips[0]["detector"],
        "release_bytes": release_bytes,
        "examples": {"clip": hero["id"], "activity": hero["activity"], "window": ex_window, "event": ex_event},
        "totals": totals,
        "groups": [
            {
                "name": g,
                "clips": [c["id"] for c in clips if c["group"] == g],
                "events": sum(len(c["events_all"]) for c in clips if c["group"] == g),
            }
            for g in GROUPS
        ],
        "activities": [
            {
                "id": c["id"],
                "activity": c["activity"],
                "group": c["group"],
                "events": len(c["events_all"]),
                "labels": len({e["task_step"] for e in c["events_all"]}),
                "example": example([c], lambda e: True),
            }
            for c in sorted(clips, key=lambda c: (GROUPS.index(c["group"]), -len(c["events_all"])))
        ],
        "coordination": [
            {
                "key": k,
                "count": coord[k],
                "share": share(coord[k], len(events)),
                "example": example(clips, lambda e, k=k: e["coordination"] == k),
            }
            for k in coord_order
        ],
        "contact": [
            {
                "key": k or "not recorded",
                "count": n,
                "share": share(n, len(events) * 2),
                "example": example(
                    clips, lambda e, k=k: e["left_hand"].get("contact_type") == k or e["right_hand"].get("contact_type") == k
                ),
            }
            for k, n in contact.most_common()
        ],
        "tools": [{"key": k, "count": n} for k, n in tools.most_common()],
        "verbs": [{"key": k, "count": n} for k, n in verbs.most_common(12)],
        "merge": merge_demo,
    }


def build_files(ids: list[str]) -> tuple[dict, int]:
    """The v1 release as a tree, with real sizes. Files of clips outside release-manifest.json are left out."""
    tree = json.loads(http(TREE_API))
    keep = []
    for it in tree:
        if it.get("type") != "file":
            continue
        p = it["path"]
        if "/" not in p or any(i in p for i in ids):
            keep.append({"path": p, "bytes": it.get("size", 0)})
    keep.sort(key=lambda f: f["path"])
    folders: dict[str, dict] = {}
    for f in keep:
        top = f["path"].split("/", 1)[0] + "/" if "/" in f["path"] else ""
        if top:
            d = folders.setdefault(top, {"path": top, "bytes": 0, "count": 0})
            d["bytes"] += f["bytes"]
            d["count"] += 1
    total = sum(f["bytes"] for f in keep)
    return {"total_bytes": total, "folders": list(folders.values()), "files": keep}, total


def prepare_eval(clips: list[dict]) -> None:
    by_id = {c["id"]: c for c in clips}
    (PUB / "eval").mkdir(parents=True, exist_ok=True)
    items = []
    for clip, f, grade, note in EVAL_FRAMES:
        fr = by_id[clip]["kept_frames"][f]
        if fr["frame_idx"] != f:
            raise SystemExit(f"eval frame mismatch {clip} {f}")
        img = PUB / "eval" / f"{clip}-{f:06d}.jpg"
        params = {"clip": clip, "f": f, "w": 960, "v": 1}
        if not fresh(f"eval-{clip}-{f}", params, [img]):
            ffmpeg("-ss", f"{seek_s(f):.4f}", "-i", video_source(clip), "-frames:v", "1", "-vf", "scale=960:-2",
                   "-q:v", "3", str(img))
            mark(f"eval-{clip}-{f}", params)
        slots = {}
        for side in ("left", "right"):
            pts = fr[f"{side}_landmarks"]
            if not pts:
                slots[side] = None
                continue
            xy = [[round(pts[i], 4), round(pts[i + 1], 4)] for i in range(0, 63, 3)]
            xs, ys = [p[0] for p in xy], [p[1] for p in xy]
            padx = max(0.02, 0.18 * (max(xs) - min(xs)))
            pady = max(0.03, 0.18 * (max(ys) - min(ys)))
            slots[side] = {
                "points": xy,
                "box": [round(min(xs) - padx, 4), round(min(ys) - pady, 4), round(max(xs) + padx, 4), round(max(ys) + pady, 4)],
                "confidence": round(fr[f"{side}_confidence"], 3),
            }
        items.append({
            "clip": clip,
            "activity": by_id[clip]["activity"],
            "frame": f,
            "src": f"/data/egoannotate/eval/{clip}-{f:06d}.jpg",
            "grade": grade,
            "note": note,
            **slots,
        })
    write_json(DATA / "eval-frames.json", items, pretty=True)
    print(f"eval stills: {[i['src'].rsplit('/', 1)[-1] for i in items]}")


def prepare_rigs() -> None:
    (PUB / "rigs").mkdir(parents=True, exist_ok=True)
    for rig, (kind, src, start, dur) in RIGS:
        path = video_source(src) if kind == "hf" else str(RIG_DL / src)
        if kind == "file" and not Path(path).exists():
            print(f"  rig {rig}: {src} not in .tooling/downloads/rigs - skipped")
            continue
        video, poster = PUB / "rigs" / f"{rig}.mp4", PUB / "rigs" / f"{rig}.jpg"
        params = {"src": src, "start": start, "dur": dur, "w": 640, "crf": 30, "v": 1}
        if not fresh(f"rig-{rig}", params, [video, poster]):
            ffmpeg("-ss", f"{start:.3f}", "-i", path, "-t", f"{dur:.3f}", "-an",
                   "-vf", "setpts=PTS-STARTPTS,scale=640:-2,fps=30", "-c:v", "libx264", "-preset", "slow",
                   "-crf", "30", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(video))
            ffmpeg("-ss", "1.0", "-i", str(video), "-frames:v", "1", "-q:v", "5", str(poster))
            mark(f"rig-{rig}", params)
        print(f"  rig {rig}: {round(video.stat().st_size / 1024)} KB")


# ---------------------------------------------------------------- main
def main() -> None:
    for tool in ("ffmpeg", "ffprobe"):
        if not shutil.which(tool):
            raise SystemExit(f"{tool} not found on PATH")

    release = fetch_json("release-manifest.json", DL / "release-manifest.json")
    ids = [v["video_id"] for v in release["videos"]]
    if set(ids) != set(ACTIVITIES):
        raise SystemExit(f"release clips changed: {sorted(set(ids) ^ set(ACTIVITIES))}")
    order = list(ACTIVITIES)

    keep: dict[str, set[int]] = {c: set() for c in order}
    for clip, f, _, _ in EVAL_FRAMES:
        keep[clip].add(f)

    clips = [prepare_clip(c, keep[c]) for c in order]

    files, release_bytes = build_files(ids)
    stats = build_stats(clips, release_bytes)

    got = {k: stats["totals"][k] for k in EXPECTED}
    if got != EXPECTED:
        raise SystemExit(f"v1 totals changed: expected {EXPECTED}, got {got}")

    DATA.mkdir(parents=True, exist_ok=True)
    write_json(DATA / "stats.json", stats, pretty=True)
    write_json(DATA / "files.json", files, pretty=True)
    write_json(
        DATA / "clips.json",
        [
            {
                "id": c["id"],
                "activity": c["activity"],
                "group": c["group"],
                "duration_s": round(c["manifest"]["media"]["video"]["duration_sec"], 1),
                "frames": c["manifest"]["media"]["video"]["n_frames"],
                "events": len(c["events_all"]),
                "windows": len(c["windows_all"]),
                "labels": len({e["task_step"] for e in c["events_all"]}),
                "excerpt": {"start_s": round(c["excerpt"][0] / 1000, 2), "end_s": round(c["excerpt"][1] / 1000, 2)},
                "excerpt_events": c["excerpt_events"],
                "whole": c["whole"],
                "summary": c["summary"],
            }
            for c in clips
        ],
        pretty=True,
    )

    # Keep the diagram on a clearly separated open hand from the public release.
    clip_id, frame_id, side = "GX010063", 2340, "right"
    hand_data = fetch_json(f"annotations/{clip_id}/hands.json", DL / clip_id / "hands.json")
    frame = next(fr for fr in hand_data["frames"] if fr["frame_idx"] == frame_id)
    chosen = {"clip": clip_id, "frame": frame_id, "side": side,
              "pts": frame[f"{side}_landmarks"], "conf": frame[f"{side}_confidence"]}
    if not chosen["pts"] or chosen["conf"] is None:
        raise SystemExit("The selected hand landmark example is missing")
    write_keypoints(chosen, clips[0]["aspect"])
    print(f"keypoint diagram: {clip_id} frame {frame_id} {side} hand")

    prepare_eval(clips)
    prepare_rigs()

    t = stats["totals"]
    print(
        f"\nv1 totals OK: {t['clips']} clips · {t['minutes']} min · {t['frames']:,} frames · {t['windows']} windows · "
        f"{t['events']} events · {t['labels']} labels · {t['steps']} steps · {t['merged_events']} merged · "
        f"release {release_bytes / 1e9:.2f} GB"
    )
    pub = sum(p.stat().st_size for p in PUB.rglob("*") if p.is_file())
    print(f"public/data/egoannotate: {pub / 1e6:.1f} MB")


if __name__ == "__main__":
    main()

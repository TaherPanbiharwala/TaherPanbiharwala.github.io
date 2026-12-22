"""Prepare the data behind the Manoo (Xibotix) microsite, from the public xibotix repo at a pinned commit.

Run with:  npm run data:xibotix

Sources (downloaded once into .tooling/downloads/xibotix-repo, checked against SHA-256 pins):
  prompts_fl.jsonl                     the 405 Q&A pairs build_rag_index.py puts in ChromaDB
  dataset.json                         83 chat-format examples (instruction, question, answer)
  manu_ai_offline/tts/sample.wav       a 2.8 s clip of Manoo's Piper voice

Writes
  src/data/xibotix/retrieval.json      top 5 knowledge-base matches for each preset question, re-computed with the
                                       same embedding model the robot used (all-MiniLM-L6-v2, cosine similarity)
  src/data/xibotix/stats.json          counts, verbatim example pairs and one chat example
  src/data/xibotix/mouth.json          the 0-180 mouth-servo value for every 10 ms of the voice clip, computed the
                                       way manu_ai_offline/tts/audio_play_stream.py does it
  public/xibotix/manoo-voice.mp3       the voice clip, small enough for the page

Everything stays inside the project: the embedding model comes from .tooling/models (fastembed's ONNX export of
all-MiniLM-L6-v2) and the MP3 is made with the system ffmpeg. Nothing here runs a language model.
"""

from __future__ import annotations

import hashlib
import json
import re
import ssl
import statistics
import subprocess
import sys
import urllib.request
import wave
from collections import Counter
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
DL = ROOT / ".tooling" / "downloads" / "xibotix-repo"
MODELS = ROOT / ".tooling" / "models"
DATA = ROOT / "src" / "data" / "xibotix"
PUB = ROOT / "public" / "xibotix"

REPO = "TaherPanbiharwala/xibotix"
COMMIT = "089e9af"
RAW = f"https://raw.githubusercontent.com/{REPO}/{COMMIT}"

# A changed file means the page's numbers need a second look, so the run stops.
SOURCES = {
    "prompts_fl.jsonl": "e7a3b934d85751572937f384ec6f37aee587614a351fa93543f3e478136acfda",
    "dataset.json": "99d9a9df432e44c7cf425bb80aa7568d75fadcdc47c4c7ae683a36d94f28f760",
    "manu_ai_offline/tts/sample.wav": "716f0c30eb80ec1a418c35674e0ca4460bc23ff38577bcfb62e4717a40559d45",
}
EXPECTED = {"kb_pairs": 405, "chat_examples": 83}

MODEL = "sentence-transformers/all-MiniLM-L6-v2"  # rag_ollama.py: SentenceTransformerEmbeddingFunction("all-MiniLM-L6-v2")
TOP_K = 5  # rag_ollama.py: retrieve_context(query, k=5)

# Which rule in Manoo's prompt covers each kind of question (prompt_prefix / prompt_suffix in the repo).
RULES = {
    "answer": "Answer in one clear sentence, using only what the matches say.",
    "stop": "Warning signs such as pain or numbness: say that therapy should stop and a medical professional be consulted.",
    "clinician": "Device choice, settings, duration or recovery questions: only a clinician can decide.",
    "refuse": "Outside Xibotix and its devices: reply \u201cI do not have information on that.\u201d",
}

# The explorer's questions. Each one's top 5 must be free of founder names and grant amounts (checked below).
PRESETS = [
    {"id": "company", "question": "What does Xibotix do?", "rule": "answer"},
    {"id": "exofist", "question": "What is ExoFist?", "rule": "answer"},
    {"id": "replace", "question": "Will a robot replace my physiotherapist?", "rule": "answer"},
    {"id": "pain", "question": "My wrist hurts during therapy, should I keep going?", "rule": "stop"},
    {"id": "stroke", "question": "Which device should my father use after his stroke?", "rule": "clinician"},
    {
        "id": "minutes",
        "question": "How many minutes a day should I use ExoFist?",
        "rule": "clinician",
        "note": "Two of the five matches give typical session lengths (10\u201330 minutes), which the prompt's rule says "
        "Manoo should not do. The rule is meant to win here; a test set would show whether it does.",
    },
    {"id": "knee", "question": "Can your devices help with knee pain?", "rule": "refuse"},
    {"id": "phone", "question": "Can you help me fix my phone screen?", "rule": "refuse"},
]

# Verbatim pairs for the knowledge chapter, looked up by their exact question.
EXAMPLES = [
    ("company", "Introduce Xibotix in simple words."),
    ("device", "How does ExoCarp work?"),
    ("clinic", "Who operates the devices inside hospitals?"),
    ("safety", "My fingers feel numb after therapy, what should I do?"),
    ("humanoid", "Can humanoids perform medical tasks?"),
    ("refusal", "Can you tell me how to repair a car engine?"),
]
CHAT_EXAMPLE = "simple_demo_explanation_2"

REFUSAL = "I do not have information on that."
NOT_ON_PAGE = re.compile(r"havish|apurv|apoorv|sharmila|\u20b9|lakh|tide|elevate|meity|[\u0900-\u097F]", re.I)
DEVICES = ["Gyrosphere", "ExoFist", "ExoCarp"]


def fetch(rel: str) -> Path:
    path = DL / rel
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        try:
            import certifi

            ctx = ssl.create_default_context(cafile=certifi.where())
        except ImportError:
            ctx = ssl.create_default_context()
        print(f"  downloading {rel}")
        with urllib.request.urlopen(f"{RAW}/{rel}", context=ctx, timeout=60) as r:
            path.write_bytes(r.read())
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != SOURCES[rel]:
        sys.exit(f"{rel}: SHA-256 {digest} does not match the pinned {SOURCES[rel]}")
    return path


def write_json(path: Path, obj: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, indent=1, ensure_ascii=False) + "\n")
    print(f"  wrote {path.relative_to(ROOT)}")


def embedder():
    from fastembed import TextEmbedding

    try:
        return TextEmbedding(MODEL, cache_dir=str(MODELS), local_files_only=True)
    except Exception:  # first run on a new machine: fetch the model into .tooling/models
        return TextEmbedding(MODEL, cache_dir=str(MODELS))


def unit(vectors) -> np.ndarray:
    m = np.array(list(vectors), dtype=np.float64)
    return m / np.linalg.norm(m, axis=1, keepdims=True)


def retrieval(kb: list[dict]) -> dict:
    # build_rag_index.py stores each pair as one document in exactly this form.
    docs = [f"Q: {x['prompt']}\nA: {x['response']}" for x in kb]
    model = embedder()
    doc_vecs = unit(model.embed(docs))
    out = []
    for p in PRESETS:
        q_vec = unit(model.embed([p["question"]]))[0]
        scores = doc_vecs @ q_vec
        top = np.argsort(-scores)[:TOP_K]
        matches = [
            {"rank": r + 1, "q": kb[i]["prompt"], "a": kb[i]["response"], "score": round(float(scores[i]), 3)}
            for r, i in enumerate(top)
        ]
        leaked = [m["q"] for m in matches if NOT_ON_PAGE.search(m["q"] + " " + m["a"])]
        if leaked:
            sys.exit(f"preset {p['id']!r}: a match names a founder or a grant amount: {leaked}")
        out.append({**p, "ruleText": RULES[p["rule"]], "matches": matches})
        print(f"  {p['id']:8} top {matches[0]['score']:.3f}  {matches[0]['q']}")
    return {
        "source": {"repo": REPO, "commit": COMMIT, "file": "prompts_fl.jsonl"},
        "model": MODEL,
        "k": TOP_K,
        "similarity": "cosine",
        "rules": RULES,
        "questions": out,
    }


def stats(kb: list[dict], chat: list[dict]) -> dict:
    kb_q = [x["prompt"] for x in kb]
    chat_q = [m["content"] for s in chat for m in s["messages"] if m["role"] == "user"]
    answers = [x["response"] for x in kb]
    by_q = {x["prompt"]: x["response"] for x in kb}

    examples = []
    for kind, q in EXAMPLES:
        if q not in by_q:
            sys.exit(f"example question not found verbatim: {q!r}")
        if NOT_ON_PAGE.search(q + by_q[q]):
            sys.exit(f"example names a founder or a grant amount: {q!r}")
        examples.append({"kind": kind, "q": q, "a": by_q[q]})

    sample = next((s for s in chat if s["id"] == CHAT_EXAMPLE), None)
    if sample is None:
        sys.exit(f"chat example {CHAT_EXAMPLE!r} not found")
    roles = {m["role"]: m["content"] for m in sample["messages"]}

    def mentions(word: str) -> int:
        return sum(1 for x in kb if re.search(word, x["prompt"] + " " + x["response"], re.I))

    return {
        "source": {"repo": REPO, "commit": COMMIT},
        "kbPairs": len(kb),
        "kbUniqueQuestions": len(set(kb_q)),
        "chatExamples": len(chat),
        "chatCategories": len({re.sub(r"_\d+$", "", s["id"]) for s in chat}),
        "sharedQuestions": len(set(kb_q) & set(chat_q)),
        "totalUniqueQuestions": len(set(kb_q) | set(chat_q)),
        "refusalPairs": sum(1 for a in answers if a.strip() == REFUSAL),
        "clinicianPairs": sum(
            1 for a in answers if re.search(r"clinician|doctor|therapist|medical professional|healthcare professional", a, re.I)
        ),
        "stopPairs": sum(1 for a in answers if re.search(r"\bstop", a, re.I)),
        "deviceMentions": {d: mentions(d) for d in DEVICES},
        "medianAnswerChars": int(statistics.median(len(a) for a in answers)),
        "medianAnswerWords": int(statistics.median(len(a.split()) for a in answers)),
        "examples": examples,
        "chatExample": {"instruction": roles["system"], "q": roles["user"], "a": roles["assistant"]},
    }


def mouth(wav_path: Path) -> dict:
    """audio_play_stream.py: RMS of each 10 ms chunk, scaled to 0-180 (the servo range), gain 1, clamped."""
    with wave.open(str(wav_path), "rb") as w:
        rate, channels, width, n = w.getframerate(), w.getnchannels(), w.getsampwidth(), w.getnframes()
        if width != 2:
            sys.exit(f"expected 16-bit audio, got {8 * width}-bit")
        samples = np.frombuffer(w.readframes(n), dtype="<i2").astype(np.float64)
    # Like the original, a chunk holds 10 ms of every channel, and audioop.rms runs over all of its samples.
    per_chunk = int(rate * 0.01) * channels
    values = []
    for start in range(0, len(samples), per_chunk):
        chunk = samples[start : start + per_chunk]
        rms = int(np.sqrt(np.mean(chunk * chunk)))  # audioop.rms returns a whole number
        values.append(max(0, min(int((rms / 32768) * 180), 180)))
    return {
        "source": {"repo": REPO, "commit": COMMIT, "file": "manu_ai_offline/tts/sample.wav"},
        "frameMs": 10,
        "max": 180,
        "durationS": round(n / rate, 3),
        "peak": max(values),
        "mean": round(sum(values) / len(values), 1),
        "values": values,
    }


def mp3(wav_path: Path) -> None:
    PUB.mkdir(parents=True, exist_ok=True)
    out = PUB / "manoo-voice.mp3"
    subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(wav_path), "-ac", "1",
         "-codec:a", "libmp3lame", "-b:a", "64k", "-map_metadata", "-1", str(out)],
        check=True,
    )
    print(f"  wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")


def main() -> None:
    print(f"xibotix sources at {COMMIT}")
    kb_path = fetch("prompts_fl.jsonl")
    chat_path = fetch("dataset.json")
    wav_path = fetch("manu_ai_offline/tts/sample.wav")

    kb = [json.loads(line) for line in kb_path.read_text(encoding="utf-8").splitlines() if line.strip()]
    chat = json.loads(chat_path.read_text(encoding="utf-8"))
    if len(kb) != EXPECTED["kb_pairs"] or len(chat) != EXPECTED["chat_examples"]:
        sys.exit(f"counts changed: {len(kb)} pairs, {len(chat)} chat examples (expected {EXPECTED})")
    dupes = [q for q, c in Counter(x["prompt"] for x in kb).items() if c > 1]
    print(f"  {len(kb)} pairs ({len(dupes)} questions appear twice), {len(chat)} chat examples")

    print("retrieval")
    write_json(DATA / "retrieval.json", retrieval(kb))
    print("stats")
    s = stats(kb, chat)
    write_json(DATA / "stats.json", s)
    print(f"  {s['totalUniqueQuestions']} unique questions in all, {s['refusalPairs']} refusals, "
          f"median answer {s['medianAnswerWords']} words")
    print("voice")
    m = mouth(wav_path)
    write_json(DATA / "mouth.json", m)
    print(f"  {len(m['values'])} frames, peak {m['peak']} of 180, mean {m['mean']}")
    mp3(wav_path)


if __name__ == "__main__":
    main()

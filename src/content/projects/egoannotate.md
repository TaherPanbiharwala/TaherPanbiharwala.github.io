---
title: EgoAnnotate
kicker: Egocentric video annotation pipeline
summary: An open-source pipeline that turns first-person video into temporally grounded hand-motion and activity annotations for robotics and embodied-AI research, released as a public dataset.
date: Sep 2026
sortDate: 2026-09-20
context: 'Pipeline: solo · dataset with Zainab Barwaniwala · open source + public dataset'
order: 1
# This project has its own microsite (src/pages/projects/egoannotate.astro). The frontmatter here still feeds the
# home-page and projects-page rows and the résumé page.
tier: microsite
cluster: vision
glyph: hand
skills: [python, computer-vision, mediapipe, vlms, opencv, ffmpeg, pydantic, sqlite, hf-hub]
metrics:
  - { value: '52,474', label: frame-level hand records }
  - { value: '132', label: caption windows }
  - { value: '87.2%', label: hands right place + side (blind eval) }
  - { value: '13', label: face-free clips }
links:
  - { label: Dataset, href: 'https://huggingface.co/datasets/TaherPanbiharwala/EgoAnnotate', icon: 'si:huggingface' }
  - { label: Code, href: 'https://github.com/TaherPanbiharwala/EgoAnnotate', icon: 'si:github' }
diagram:
  caption: Clean footage feeds two annotation layers in parallel; their outputs are validated, hashed and released together.
  columns: 5
  nodes:
    - { id: video, label: Egocentric video, sub: GoPro head mount · 13 clips, col: 0, row: 0, kind: input }
    - { id: prep, label: Data preparation, sub: probe · face cuts · normalise · hash, col: 1, row: 0 }
    - { id: hands, label: Hand tracking, sub: MediaPipe · 21 landmarks · 29.97 fps, col: 2, row: 0 }
    - { id: captions, label: Caption generation, sub: 8 frames per 6 s window → merge, col: 2, row: 1 }
    - { id: store, label: Merge annotations, sub: JSON · Parquet · SQLite, col: 3, row: 0, kind: store }
    - { id: evaluation, label: Evaluate annotations, sub: blind checks · hands and captions, col: 4, row: 0 }
    - { id: hf, label: Hugging Face dataset, sub: v1 · 3.5 GB · CC-BY-4.0, col: 4, row: 1, kind: output }
  edges:
    - { from: video, to: prep }
    - { from: prep, to: hands }
    - { from: prep, to: captions }
    - { from: hands, to: store }
    - { from: captions, to: store }
    - { from: store, to: hf }
    - { from: store, to: evaluation }
resume:
  title: EgoAnnotate — Egocentric Video Annotation Pipeline
  date: Sept 2026
  href: 'https://github.com/TaherPanbiharwala/EgoAnnotate'
  bullets:
    - 'Built an open-source pipeline that transforms egocentric video into temporally grounded hand-motion and activity annotations for robotics and embodied-AI research.'
    - 'Generated 52,474 frame-level hand records across 13 curated clips using 30-FPS MediaPipe tracking, 21 3D landmarks per hand, and wrist-continuity checks.'
    - 'Designed a VLM schema for activity, atomic actions, and per-hand state; added validation plus resumable cost, latency, and provenance logging across 132 six-second windows.'
    - 'Released a 13-video, 4.3GB CC-BY-4.0 dataset on Hugging Face, with face-redacted video, synchronized JSON/Parquet hand landmarks, dense captions, and SHA-256 provenance.'
---

EgoAnnotate turns head-mounted video of everyday tasks into frame-level hand landmarks, dense three-layer captions and
per-hand states, checked by blind-first evaluation tools and released as an open CC-BY-4.0 dataset. The full write-up
lives on the project's microsite.

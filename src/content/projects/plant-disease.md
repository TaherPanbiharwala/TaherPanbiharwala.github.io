---
title: Plant Disease Detection
tier: microsite
kicker: Domain adaptation with MobileNetV2
summary: Two-phase transfer learning that moves a lightweight MobileNetV2 from clean lab photos (PlantVillage) to messy real-world field images (PlantDoc) for 28-class plant-disease classification.
date: Feb 2026
sortDate: 2026-02-11
context: Solo project · PyTorch
order: 3
cluster: adaptation
glyph: unfreeze
skills: [python, pytorch, computer-vision, transfer-learning, fine-tuning, transformers, jupyter]
metrics:
  - { value: '48.31%', label: test accuracy (from 19.49%) }
  - { value: '+148%', label: relative improvement }
  - { value: '47%', label: weighted F1 (test) }
  - { value: '51.4%', label: validation accuracy }
links:
  - { label: Code, href: 'https://github.com/TaherPanbiharwala/mobilenetv2-plantdoc-adaptation', icon: 'si:github' }
# The clickable pipeline at the top of the microsite (src/components/plant-disease/PipelineOverview.astro).
diagram:
  caption: Phase 1 trains only the new head on a frozen backbone; phase 2 also trains the last three blocks and the final 1×1 convolution.
  columns: 4
  nodes:
    - { id: pv, label: PlantVillage model, sub: lab photos · 38 classes, col: 0, row: 0, kind: store }
    - { id: p1, label: Phase 1 · head only, sub: 10 epochs → 40.7% val, col: 1, row: 0 }
    - { id: p2, label: Phase 2 · last 3 blocks, sub: 20 epochs → 51.4% val, col: 2, row: 0 }
    - { id: test, label: PlantDoc test photos, sub: 236 photos · 48.31%, col: 3, row: 0, kind: output }
    - { id: field, label: PlantDoc field photos, sub: '1,873 train · 469 val', col: 0, row: 1, kind: input }
    - { id: head, label: New 28-class head, sub: 1280 → 640 → 320 → 28, col: 1, row: 1 }
  edges:
    - { from: pv, to: p1 }
    - { from: p1, to: p2 }
    - { from: p2, to: test }
    - { from: field, to: head }
    - { from: head, to: p1 }
resume:
  title: Plant Disease Detection using MobileNetV2
  subtitle: Domain Adaptation & Transfer Learning
  date: Feb 2026
  href: 'https://github.com/TaherPanbiharwala/mobilenetv2-plantdoc-adaptation'
  bullets:
    - 'Implemented two-phase transfer learning to adapt MobileNetV2 from controlled lab images (PlantVillage) to real-world field conditions (PlantDoc) for 28-class plant disease classification.'
    - 'Achieved 148% relative improvement (19.49% → 48.31% test accuracy) with 51.4% validation accuracy and 50.1% weighted F1-score on out-of-distribution data.'
    - 'Applied progressive unfreezing: trained a custom 3-layer classification head (1280→640→320→28) with a frozen backbone (Phase 1), then unfroze the last 3 MobileNetV2 blocks with fixed BatchNorm to prevent catastrophic forgetting (Phase 2).'
---

Two-phase transfer learning that adapts a MobileNetV2 trained on lab photos (PlantVillage) to field photos (PlantDoc).
The full write-up lives on the project's microsite (src/pages/projects/plant-disease.astro); this frontmatter feeds the
project rows and the résumé, whose bullets match the PDF.

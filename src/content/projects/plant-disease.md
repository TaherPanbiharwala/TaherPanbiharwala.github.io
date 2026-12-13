---
title: Plant Disease Detection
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
  - { value: '51.4%', label: validation accuracy }
  - { value: '50.1%', label: weighted F1 }
links:
  - { label: Code, href: 'https://github.com/TaherPanbiharwala/mobilenetv2-plantdoc-adaptation', icon: 'si:github' }
diagram:
  caption: Phase 1 trains only the new head on a frozen backbone; phase 2 unfreezes the last three blocks while BatchNorm stays fixed.
  columns: 4
  nodes:
    - { id: pv, label: PlantVillage weights, sub: lab photos · 38 classes, col: 0, row: 0, kind: store }
    - { id: p1, label: Phase 1 · 10 epochs, sub: frozen backbone → 40.7% val, col: 1, row: 0 }
    - { id: p2, label: Phase 2 · 20 epochs, sub: unfreeze last 3 blocks → 51.4% val, col: 2, row: 0 }
    - { id: test, label: PlantDoc test set, sub: 19.49% → 48.31% accuracy, col: 3, row: 0, kind: output }
    - { id: field, label: PlantDoc field images, sub: '2,578 images · 28 classes', col: 0, row: 1, kind: input }
    - { id: head, label: New classifier head, sub: 1280 → 640 → 320 → 28, col: 1, row: 1 }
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

## The problem

Plant-disease classifiers trained on clean, uniform lab photographs collapse on real field images: different lighting, cluttered backgrounds, odd angles and lower image quality. The question was how much of that gap careful transfer learning can recover while keeping a model small enough for phones.

## Approach

- **Start from lab knowledge.** MobileNetV2 pre-trained on PlantVillage (38 classes), 224 × 224 inputs and 1280-dimensional features.
- **Replace the head.** A three-layer classifier, 1280 → 640 → 320 → 28, with dropout for regularisation.
- **Phase 1 — classifier initialisation (10 epochs).** Freeze the backbone and keep BatchNorm in eval mode; train only the head. Validation accuracy reaches 40.7%.
- **Phase 2 — progressive unfreezing (20 epochs).** Unfreeze the last three inverted-residual blocks while BatchNorm stays fixed, preserving the pre-trained feature statistics and preventing catastrophic forgetting. Validation accuracy reaches 51.4%.

## Results on PlantDoc

PlantDoc has 2,578 real-world field images across 28 classes (1,873 train, 469 validation, 236 test).

| Metric | Baseline | Final |
| --- | ---: | ---: |
| Test accuracy | 19.49% | **48.31%** |
| Validation accuracy | — | 51.4% |
| Weighted F1 | — | 50.1% |

That is a 148% relative improvement on out-of-distribution data, from a model with only about 3.5 million parameters in its backbone.

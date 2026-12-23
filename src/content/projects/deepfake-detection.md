---
title: Deepfake Detection
tier: microsite
kicker: Real-or-fake face classifier with Meso-4
summary: A very small neural network, Meso-4, that labels face photos as real or deepfake. I trained it on 19,202 faces in an hour and a half on a MacBook Air, and it got 89.0% of 2,200 validation faces right. A five-person team project at the NUS summer school.
date: Jun 2024
sortDate: 2024-06-25
context: Team 8, five people · NUS summer school, Singapore · Keras and TensorFlow
order: 6
cluster: vision
glyph: meso
skills: [python, computer-vision, keras, tensorflow, jupyter]
# From the notebook's log (src/data/deepfake/facts.ts). No separate test was run, so nothing here is a test score.
metrics:
  - { value: '89.0%', label: validation accuracy }
  - { value: '19,202', label: training faces }
  - { value: '27,977', label: parameters }
  - { value: '32', label: epochs }
links:
  - { label: Code, href: 'https://github.com/TaherPanbiharwala/Deepfake-Detection', icon: 'si:github' }
# The clickable pipeline at the top of the microsite (src/components/deepfake/PipelineOverview.astro).
diagram:
  caption: Training faces are zoomed and flipped at random and pass through Meso-4, which gives each one a score; after every epoch the network is checked on separate faces.
  columns: 4
  nodes:
    - { id: faces, label: Training faces, sub: '19,202 · half of them fake', col: 0, row: 0, kind: input }
    - { id: vary, label: Data augmentation, sub: at random, every time, col: 1, row: 0 }
    - { id: net, label: Meso4 CNN, sub: 4 blocks · 27,977 parameters, col: 2, row: 0 }
    - { id: score, label: Real or fake, sub: a score from 0 to 1, col: 3, row: 0, kind: output }
    - { id: train, label: Training, sub: 32 epochs on a laptop, col: 2, row: 1 }
    - { id: check, label: Validation faces, sub: '2,200 · after every epoch', col: 3, row: 1, kind: input }
  edges:
    - { from: faces, to: vary }
    - { from: vary, to: net }
    - { from: net, to: score }
    - { from: train, to: net }
    - { from: check, to: train }
---

A Meso-4 network that labels face photos as real or fake, trained in June 2024 for Team 8's project at the NUS summer
school. The full write-up lives on the project's microsite (src/pages/projects/deepfake-detection.astro); this frontmatter
feeds the project rows. There is no `resume` field: the project isn't on the PDF résumé.

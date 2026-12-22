---
title: Manoo
tier: microsite
kicker: Offline voice assistant for a humanoid robot
summary: The software behind Manoo, Xibotix's humanoid robot. It hears a question, finds the five closest of about 480 question-and-answer pairs, answers in a sentence or two with a 4-bit Qwen 2.5 model on llama.cpp, and speaks while the robot's mouth moves, all offline on one Mac.
date: Nov 2025 – Jan 2026
sortDate: 2025-11-03
context: AI internship at Xibotix · Python
order: 4
cluster: edge
glyph: voice
skills: [python, llms, rag, llama-cpp, prompt-engineering, chromadb]
metrics:
  - { value: '~480', label: question-and-answer pairs in its knowledge }
  - { value: '1.5–3 s', label: per answer in my timing (from 3–5 s) }
  - { value: '5', label: closest pairs given to the model per question }
  - { value: '1.5B', label: parameters, 4-bit, running offline }
links:
  - { label: Code, href: 'https://github.com/TaherPanbiharwala/xibotix', icon: 'si:github' }
# The clickable pipeline at the top of the microsite (src/components/xibotix/PipelineOverview.astro).
diagram:
  caption: A question is heard, matched against the knowledge base, answered under the safety rules, spoken, and the robot's mouth moves with the sound.
  columns: 4
  nodes:
    - { id: stt, label: Speech to text, sub: Vosk · Indian English, col: 0, row: 0, kind: input }
    - { id: find, label: Find the 5 closest pairs, sub: ChromaDB · all-MiniLM-L6-v2, col: 1, row: 0 }
    - { id: answer, label: Answer in a sentence, sub: Qwen 2.5 1.5B · llama.cpp, col: 2, row: 0 }
    - { id: speak, label: Speak the answer, sub: Piper, col: 3, row: 0 }
    - { id: kb, label: Knowledge base, sub: 405 Q&A pairs, col: 1, row: 1, kind: store }
    - { id: rules, label: Safety rules, sub: no medical advice, col: 2, row: 1, kind: guard }
    - { id: face, label: Mouth servo, sub: loudness → 0–180, col: 3, row: 1, kind: output }
  edges:
    - { from: stt, to: find }
    - { from: kb, to: find }
    - { from: find, to: answer }
    - { from: rules, to: answer }
    - { from: answer, to: speak }
    - { from: speak, to: face }
---

The software behind Manoo, the humanoid robot of Xibotix, built during my AI internship there. The full write-up lives on
the project's microsite (src/pages/projects/xibotix.astro). This frontmatter feeds the project rows. There is no
`resume` field: the internship is on the résumé under Work experience (src/content/experience/xibotix.md).

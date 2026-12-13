---
role: AI Intern
org: Xibotix
location: India
start: Nov 2025
end: Jan 2026
sortDate: 2025-11-03
summary: Built Manoo, an offline, safety-constrained RAG assistant for a humanoid robot that explains Xibotix's hand–wrist rehabilitation devices.
bullets:
  - 'Built an AI-powered humanoid assistant using RAG with Qwen 2.5 and a llama.cpp server to answer complex domain-specific queries.'
  - 'Benchmarked multiple LLMs (Gemma, LLaMA variants) and created a 500+ conversation domain-constrained dataset to optimise safety and quality.'
  - 'Reduced end-to-end latency from 3–5 s to 1.5–3 s through RAG grounding, prompt engineering and GGUF-based edge inference.'
skills: [python, llms, rag, llama-cpp, prompt-engineering, chromadb]
latency:
  before: [3, 5]
  after: [1.5, 3]
  max: 5
links:
  - { label: Code, href: 'https://github.com/TaherPanbiharwala/xibotix', icon: 'si:github' }
resume:
  title: AI Intern
  subtitle: Xibotix
  date: Nov 2025 – Jan 2026
  bullets:
    - 'Built an AI-powered humanoid assistant using RAG with Qwen 2.5 and a llama.cpp server to answer complex domain-specific queries.'
    - 'Benchmarked multiple LLMs (Gemma, LLaMA variants) and created a 500+ conversation domain-constrained dataset to optimize safety and quality.'
    - 'Reduced end-to-end latency from 3–5s to 1.5–3s through RAG grounding, prompt engineering, and GGUF-based edge inference.'
---

Manoo runs fully offline: **Qwen2.5-1.5B-Instruct** quantised to GGUF Q4_K_M is served by `llama.cpp` with Metal acceleration through an OpenAI-compatible API, and answers are grounded in a ChromaDB knowledge base embedded with `all-MiniLM-L6-v2`. A domain-restricted system prompt enforces the safety rules a rehabilitation context needs — no diagnoses, no device-parameter recommendations, and a mandatory clinician referral for therapy decisions — and every response logs retrieval, generation and end-to-end latency.

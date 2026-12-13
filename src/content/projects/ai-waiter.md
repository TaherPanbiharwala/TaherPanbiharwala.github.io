---
title: AI Waiter
kicker: Multi-agent restaurant assistant
summary: A conversational waiter that answers menu questions and takes orders by voice or chat — a fine-tuned Gemma-2B behind a hierarchical LangGraph workflow, with RAG over the menu and guaranteed JSON orders.
date: Sep 2025
sortDate: 2025-09-15
context: Samsung PRISM hackathon · Team Biscuit, VIT Vellore
order: 4
cluster: agents
glyph: graph
skills: [python, llms, fine-tuning, multi-agent, langgraph, langchain, rag, chromadb, fastapi, streamlit, docker, prompt-engineering]
metrics:
  - { value: '17,000', label: synthetic dialogues }
  - { value: '84.45', label: BLEU-4 }
  - { value: '1.00', label: slot-filling F1 }
  - { value: '31', label: restaurant scenarios }
links:
  - { label: Code, href: 'https://github.com/TaherPanbiharwala/Waiter-chatbot', icon: 'si:github' }
  - {
      label: Live demo,
      href: 'https://taherpanbiharwala-samsung-prism-streamlit-app-hl7e7o.streamlit.app/',
      icon: 'player-play',
      note: may take ~30 s to wake,
    }
  - {
      label: Demo video,
      href: 'https://drive.google.com/drive/folders/1WTXjrST7-KWTxu8nUN0A-owtKpENCHNH?usp=sharing',
      icon: 'video',
    }
diagram:
  caption: LangGraph keeps conversation state and enforces JSON-compliant orders; menu answers are grounded with retrieval.
  columns: 4
  nodes:
    - { id: guest, label: Guest, sub: voice or chat · Streamlit, col: 0, row: 0, kind: input }
    - { id: voice, label: Vosk ASR · Piper TTS, sub: speech in, speech out, col: 1, row: 0 }
    - { id: graph, label: LangGraph orchestrator, sub: state · routing · JSON checks, col: 2, row: 0 }
    - { id: order, label: Structured order, sub: JSON for the POS, col: 3, row: 0, kind: output }
    - { id: menu, label: Menu RAG, sub: ChromaDB + sentence embeddings, col: 1, row: 1, kind: store }
    - { id: llm, label: Gemma-2-2B (fine-tuned), sub: 17k dialogues · served by Ollama, col: 2, row: 1 }
  edges:
    - { from: guest, to: voice }
    - { from: voice, to: graph }
    - { from: graph, to: order }
    - { from: menu, to: graph }
    - { from: graph, to: llm }
resume:
  title: AI Waiter Chatbot — Restaurant Automation System
  subtitle: Samsung PRISM Hackathon Project
  date: Sept 2025
  href: 'https://github.com/TaherPanbiharwala/Waiter-chatbot'
  bullets:
    - 'Designed an LLM-powered restaurant assistant that automates menu questions and food ordering using fine-tuned Gemma-2B-IT and a multi-agent LangGraph architecture.'
    - 'Generated a 17,000-dialogue synthetic dataset spanning 31 restaurant scenarios using LLaMA 3.3 through the Groq API.'
    - 'Fine-tuned Gemma-2B-IT, achieving BLEU-4 of 84.45 and perfect slot-filling performance (F1 = 1.00).'
    - 'Built a hierarchical agentic workflow with LangChain and LangGraph, including RAG-based menu retrieval for grounded responses.'
---

## The problem

At peak hours restaurants face order delays, dietary mix-ups and inconsistent service. For the Samsung PRISM hackathon our team built a conversational waiter that talks to guests by voice or chat, recommends dishes, takes the order and hands structured output to the point-of-sale system.

## What we built

- **Synthetic training data.** 17,000 restaurant dialogues across 31 scenarios — greetings, ordering, dietary restrictions, complaints — generated with LLaMA 3.3 through the Groq API.
- **A fine-tuned small model.** Gemma-2-2B-IT fine-tuned on those dialogues and served locally with Ollama.
- **Hierarchical agents.** A LangGraph workflow manages conversation state and routing and guarantees JSON-compliant orders, with retrieval over the menu (LangChain + ChromaDB) so answers stay grounded.
- **Voice in, voice out.** Vosk for speech recognition and Piper for speech synthesis, behind a FastAPI service and a Streamlit front end.

## Results on the test set

| Metric | Score |
| --- | ---: |
| BLEU-4 | 84.45 |
| chrF | 96.34 |
| ROUGE-1 / 2 / L F1 | ~0.93 |
| BERTScore F1 | 0.9277 |
| Structured slot F1 | **1.000** |

Exact match is 0.0, which is expected: natural replies vary in wording while the extracted order slots stay perfect.

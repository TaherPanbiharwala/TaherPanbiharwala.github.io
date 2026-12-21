---
title: AI Waiter
tier: microsite
kicker: Multi-agent restaurant assistant
summary: A restaurant chat assistant that answers from the real menu, takes and confirms orders and splits the bill — a LangGraph router with two managers, menu search with ChromaDB, and a Gemma-2-2B model fine-tuned on 17,000 synthetic conversations. Every order holds only real menu dishes at menu prices.
date: Sep 2025
sortDate: 2025-09-15
context: Solo build · Team Biscuit, Samsung PRISM hackathon
order: 4
cluster: agents
glyph: graph
skills: [python, llms, fine-tuning, transformers, multi-agent, langgraph, langchain, rag, chromadb, pydantic, fastapi, streamlit, docker, prompt-engineering]
metrics:
  - { value: '17,000', label: synthetic dialogues }
  - { value: '84.45', label: BLEU-4 }
  - { value: '1.00', label: slot-filling F1 }
  - { value: '31', label: restaurant scenarios }
links:
  - { label: Code, href: 'https://github.com/TaherPanbiharwala/Waiter-chatbot', icon: 'si:github' }
  - {
      label: Model & data,
      href: 'https://drive.google.com/drive/folders/1WTXjrST7-KWTxu8nUN0A-owtKpENCHNH?usp=sharing',
      icon: 'database',
    }
# The clickable pipeline at the top of the microsite (src/components/ai-waiter/PipelineOverview.astro).
diagram:
  caption: A router reads each message and hands it to the ordering or payment manager; every dish is matched to the menu before it reaches the kitchen.
  columns: 4
  nodes:
    - { id: data, label: Synthetic conversations, sub: '17,000 · LLaMA 3.3', col: 0, row: 0, kind: store }
    - { id: model, label: Fine-tuned Gemma 2 2B, sub: LoRA · runs in Ollama, col: 1, row: 0 }
    - { id: menu, label: Menu search, sub: 145 dishes · ChromaDB, col: 2, row: 0, kind: store }
    - { id: guards, label: Menu-match guards, sub: real dishes · menu prices, col: 3, row: 0, kind: guard }
    - { id: guest, label: Guest message, sub: chat · Streamlit, col: 0, row: 1, kind: input }
    - { id: router, label: Router, sub: 10 intents · model + rules, col: 1, row: 1 }
    - { id: ordering, label: Ordering manager, sub: menu · take · confirm, col: 2, row: 1 }
    - { id: ticket, label: Kitchen ticket, sub: confirmed by the guest, col: 3, row: 1, kind: output }
    - { id: payment, label: Payment manager, sub: bill · split · pay, col: 2, row: 2 }
    - { id: bill, label: Bill & payment, sub: stand-in gateway, col: 3, row: 2, kind: output }
  edges:
    - { from: data, to: model }
    - { from: model, to: router }
    - { from: menu, to: ordering }
    - { from: guards, to: ticket }
    - { from: guest, to: router }
    - { from: router, to: ordering }
    - { from: ordering, to: ticket }
    - { from: router, to: payment }
    - { from: payment, to: bill }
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

A restaurant chat assistant built on a LangGraph router with ordering and payment managers.
The full write-up lives on the project's microsite (src/pages/projects/ai-waiter.astro); this frontmatter feeds the
project rows and the résumé, whose bullets match the PDF.

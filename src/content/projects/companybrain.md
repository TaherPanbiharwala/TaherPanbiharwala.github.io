---
title: CompanyBrain
tier: microsite
kicker: Multi-tenant RAG knowledge platform
summary: A multi-tenant knowledge platform where a team uploads its documents and asks questions in plain English, getting answers that cite their sources, limited by the database to what each person may see.
date: Jul – Sep 2026
sortDate: 2026-09-10
context: Solo project · open source
order: 2
cluster: retrieval
glyph: rrf
skills: [typescript, sql, rag, graphrag, hybrid-search, llms, postgresql, pgvector, prompt-engineering]
metrics:
  - { value: '91.46%', label: strict Recall-All@5 }
  - { value: '97.56%', label: any-session recall@5 }
  - { value: '94.31%', label: evidence recall@5 }
  - { value: '500', label: LongMemEval-S questions }
links:
  - { label: Code, href: 'https://github.com/TaherPanbiharwala/CompanyBrain', icon: 'si:github' }
# The clickable pipeline at the top of the microsite (src/components/companybrain/PipelineOverview.astro).
# The store sits directly above search so the store → search edge is vertical and never shares a port.
diagram:
  caption: Uploaded documents are chunked and embedded into Postgres; a question runs four searches fused into one ranking; Row-Level Security scopes every read, and a background cycle adds links and facts.
  columns: 4
  nodes:
    - { id: docs, label: Documents, sub: uploaded files, col: 0, row: 0, kind: input }
    - { id: ingest, label: Ingest, sub: extract · chunk · embed, col: 1, row: 0 }
    - { id: store, label: Postgres + pgvector, sub: passages · links · facts, col: 2, row: 0, kind: store }
    - { id: cycle, label: Background cycle, sub: links · facts, col: 3, row: 0 }
    - { id: question, label: Question, sub: plain English, col: 1, row: 1, kind: input }
    - { id: search, label: Hybrid search, sub: 4 methods · fused, col: 2, row: 1 }
    - { id: answer, label: Cited answer, sub: evidence only, col: 3, row: 1, kind: output }
    - { id: rls, label: Row-Level Security, sub: workspace + access list, col: 2, row: 2, kind: guard }
  edges:
    - { from: docs, to: ingest }
    - { from: ingest, to: store }
    - { from: store, to: cycle }
    - { from: store, to: search }
    - { from: question, to: search }
    - { from: search, to: answer }
    - { from: rls, to: search }
resume:
  title: CompanyBrain — Multi-Tenant RAG Knowledge Platform
  date: Aug 2026 – Sept 2026
  href: 'https://github.com/TaherPanbiharwala/CompanyBrain'
  bullets:
    - 'Built a multi-tenant RAG platform that ingests documents, meetings, messages, and tickets, then returns cited, permission-scoped answers.'
    - 'Achieved 91.46% strict Recall-All@5 and 97.56% any-session recall@5 on the 500-question LongMemEval-S benchmark using top-5 hybrid retrieval.'
    - 'Designed four-arm hybrid retrieval combining keyword, pgvector HNSW cosine similarity, and title matching with weighted Reciprocal Rank Fusion.'
    - 'Built resumable background processing for knowledge-graph links and fact extraction using checkpoints, workspace locks, and transactional AI-cost budgets.'
    - 'Enforced database-level tenant isolation with Postgres Row-Level Security and ACL overlap policies.'
---

CompanyBrain is a multi-tenant knowledge platform: a team uploads its documents, asks questions in plain English and
gets answers that cite their sources, limited by Postgres Row-Level Security to what each person may see. The full
write-up lives on the project's microsite (src/pages/projects/companybrain.astro); this frontmatter feeds the project
rows and the résumé.

---
title: CompanyBrain
tier: microsite
kicker: Multi-tenant RAG knowledge platform
summary: A knowledge platform that ingests a team's documents, meetings, messages and tickets, then answers plain-English questions with citations — scoped to each caller's workspace and permissions by the database itself.
date: Aug – Sep 2026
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
diagram:
  caption: Four retrieval arms are fused with weighted Reciprocal Rank Fusion in a single SQL statement; Row-Level Security scopes every step.
  columns: 4
  nodes:
    - { id: src, label: Sources, sub: docs · meetings · chat · tickets, col: 0, row: 0, kind: input }
    - { id: ingest, label: Ingest · chunk · embed, sub: Nango · Google Drive · upload, col: 1, row: 0 }
    - { id: db, label: Postgres + pgvector, sub: HNSW cosine index, col: 2, row: 0, kind: store }
    - { id: rls, label: Row-Level Security, sub: workspace + ACL overlap, col: 3, row: 0, kind: guard }
    - { id: q, label: Plain-English question, sub: scoped to the caller, col: 0, row: 1, kind: input }
    - { id: arms, label: 4-arm hybrid retrieval, sub: keyword AND · OR · vector · title, col: 1, row: 1 }
    - { id: rrf, label: Weighted RRF, sub: one SQL statement, col: 2, row: 1 }
    - { id: ans, label: Cited answer, sub: top-5 evidence chunks, col: 3, row: 1, kind: output }
  edges:
    - { from: src, to: ingest }
    - { from: ingest, to: db }
    - { from: q, to: arms }
    - { from: db, to: arms }
    - { from: arms, to: rrf }
    - { from: rrf, to: ans }
    - { from: rls, to: db }
    - { from: rls, to: rrf }
resume:
  title: CompanyBrain — Multi-Tenant RAG Knowledge Platform
  date: Aug 2026 – Sept 2026
  href: 'https://github.com/TaherPanbiharwala/CompanyBrain'
  bullets:
    - 'Built a multi-tenant RAG platform that ingests documents, meetings, messages, and tickets, then returns cited, permission-scoped answers.'
    - 'Achieved 91.46% strict Recall-All@5 and 97.56% any-session recall@5 on the 500-question LongMemEval-S benchmark using top-5 hybrid retrieval.'
    - 'Designed four-arm hybrid retrieval combining keyword, pgvector HNSW cosine similarity, and title matching with weighted Reciprocal Rank Fusion.'
    - 'Built resumable background processing for knowledge-graph links and fact extraction using checkpoints, workspace locks, and transactional AI-cost budgets.'
    - 'Enforced database-level tenant isolation with Postgres Row-Level Security and ACL overlap policies; integrated Nango for permission-preserving Google Drive sync.'
---

## The problem

Teams accumulate decisions across documents and tools, then lose time hunting for the one discussion that answers a question. Search across that sprawl has to be accurate — and it must never turn one team's data into another team's search result.

## What I built

- **Hybrid retrieval in one SQL statement.** Keyword AND and OR, pgvector HNSW cosine similarity and title-match candidates are fused with weighted Reciprocal Rank Fusion inside a single query.
- **Cited answers.** The answer pipeline only sees retrieved evidence and returns citations tied to the source chunks.
- **Tenancy enforced by the database.** Postgres Row-Level Security, workspace membership and ACL-overlap policies constrain every read. The application connects through a non-`BYPASSRLS` role, so isolation is enforced by Postgres rather than a best-effort application filter.
- **Derived knowledge.** Document links, backlinks and facts are extracted in resumable, workspace-scoped background phases with checkpoints, locks and transactional AI-spend ledgers.
- **Permission-preserving ingestion.** Nango provides the connector layer; Google Drive is the first integrated source, alongside direct text and file upload.

## Evaluation on LongMemEval-S

[LongMemEval-S](https://huggingface.co/datasets/xiaowu0162/longmemeval) is a public benchmark for long-term conversational memory: each question is evaluated against dozens of conversation sessions, and the system must retrieve the ones that contain the answer. Retrieval-only results, all 500 questions, top five chunks, with reranking and query expansion disabled:

| Metric | Result |
| --- | ---: |
| Strict `recall_all@5` | **91.46%** |
| Any-session recall@5 | 97.56% (487 / 500) |
| Evidence recall@5 | 94.31% |
| p50 / p95 search latency | 3.575 s / 5.078 s |
| Degraded retrievals / scored failures | 0 / 0 |

Embeddings come from OpenAI `text-embedding-3-small` at 1536 dimensions. Each benchmark question runs in its own RLS-scoped workspace, and a fail-closed, campaign-wide embedding budget capped spend at $10. The run measures retrieval evidence only, not generated-answer quality.

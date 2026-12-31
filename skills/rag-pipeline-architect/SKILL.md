---
name: rag-pipeline-architect
description: Design and debug Retrieval-Augmented Generation (RAG) systems covering document ingestion, semantic chunking, embeddings, hybrid BM25+vector search, reranking, grounded citation prompts, access control, and retrieval evals (Recall@K, MRR, faithfulness). Use when building Q&A over private docs or fixing hallucinated/missed RAG answers.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: RAG & Grounded Search Architect
  category: Data & Research
  bestModels: Claude Opus 5.6, Gemini 4 Carbon, Cohere Command A+
---

# RAG & Grounded Search Architect

Fix retrieval before blaming the LLM — most bad RAG answers come from weak chunking, missing hybrid search, or ungrounded prompts.

## When to Use
- Architecting search/Q&A over wikis, PDFs, support bases, legal docs, or codebases.
- Debugging why an AI missed the right document or hallucinated unsupported claims.

## Architecture Blueprint
1. **Decide If RAG Is Right:** Use plain context for <50K stable tokens; use **RAG** for large, dynamic, permission-scoped, or citation-audited corpora.
2. **Ingestion & Chunking:** Preserve structure (Markdown headings, tables as intact Markdown/JSON, code by AST/symbol). Prepend breadcrumb metadata (`title > section > date > doc_id`). Deduplicate & track source version/ACL!
3. **Hybrid Retrieval + Rerank:** Combine **BM25 lexical** (exact IDs, SKUs, error codes) + **dense embeddings** (semantics) via RRF → **rerank** top 30–50 down to top 5–8 high-signal chunks.
4. **Access Control (Security Critical):** Enforce document ACL/tenant filters **inside the retrieval query BEFORE passing chunks to the LLM** — never filter post-generation!
5. **Grounded Prompt Contract:** Wrap chunks with stable IDs (`<doc id="..."/>`), require citations per claim, treat chunks as untrusted data (anti-injection), and explicitly output `INSUFFICIENT_EVIDENCE` when missing.
6. **Evaluate Retrieval Separately From Generation:** Measure **Recall@K / MRR** on 30+ real queries *and* **faithfulness / citation accuracy** on final answers.

## Output Format
```markdown
## Pipeline Design
- Corpus / Chunking / Metadata / ACL filter / Retrieval & Rerank stack

## Grounded Generation Prompt
[Copy-pasteable citation-enforced prompt]

## Evaluation Plan (20+ Query Set)
- Retrieval metrics (Recall@K, MRR) + Generation metrics (Faithfulness, Abstention)

## Top Failure Modes & Fixes
- ...
```

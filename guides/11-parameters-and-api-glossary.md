---
title: Parameters, API Controls & Architecture Reference
category: Reference
order: 11
readTime: 5 min
summary: Quick-reference guide covering temperature, top_p, penalties, reasoning knobs, max_tokens, stop_reason, caching, structured outputs, RAG, and fine-tuning trade-offs.
updated: 2026-12-23
---

# Parameters, API Controls & Architecture Reference

The right prompt sent with the wrong API parameter still fails. Use this cheat sheet whenever wiring models into production.

## Core Generation & Reasoning Parameters

| Parameter | What It Controls | Safe Defaults & Gotchas |
|---|---|---|
| `temperature` | Sampling randomness (`0` deterministic → `1+` diverse) | `0` for extraction/tests (non-thinking only); **`DeepSeek-V4.1` thinking mode ignores it silently!** |
| `top_p` | Nucleus probability cutoff | Leave default unless tuning; avoid crushing both `temperature` AND `top_p` together. |
| `frequency_penalty` / `presence_penalty` | Penalize repeated tokens / topics | Keep `0` for code & JSON (syntax repeats naturally). Ignored in DeepSeek thinking mode. |
| `max_tokens` | Output token ceiling *(includes thinking tokens!)* | Never use `2048–4096` on complex thinking/coding tasks. Claude Opus 5.6 coding: `128000` streamed. |
| `reasoning_effort` / `effort` | Latent thinking compute budget | `low` triage · `medium` default · `high`/`max` hard reasoning · DeepSeek accepts `1–100`. |
| `stop_reason` | Why generation ended | Always handle `max_tokens` (truncated), `tool_use`, and `refusal` explicitly. |
| `prompt_cache_key` / TTL | Prefix cache routing & lifetime | Byte-identical static prefix first; 1h TTL on Claude for >5 min builds; sticky key on Grok 4.7. |
| `stream` | Incremental SSE token delivery | Always enable for UIs and long thinking runs to prevent HTTP timeouts. |

## When to Use Prompting vs RAG vs Skills vs Fine-Tuning

| Need | Best Mechanism | Why |
|---|---|---|
| One-off task or format tweak | **Clean Prompt** | Zero setup, instant iteration |
| Reusable domain playbook across agents | **Agent Skill (`SKILL.md`)** | Loads on demand (<5K tokens), portable across 40+ clients |
| Always-on repo rules/commands | **`AGENTS.md` / `CLAUDE.md`** | Concise session-level invariants |
| Changing / private / citable facts | **RAG (Hybrid + Rerank)** | Grounded, updatable, auditable — no retraining |
| Deterministic side effects / safety gates | **Code / Hooks / Permissions** | Prompts guide probability; code enforces guarantees |
| Narrow high-volume style/classification at tiny latency | **Fine-Tuning** *(last resort)* | Only after Prompt + RAG + Evals prove a repeatable gap |

## Production Cost Levers Checklist
1. **Model routing:** Tier 0 (`$0.07–$0.30/M`) for triage/extraction → escalate only failures.
2. **Prompt caching:** Keep prefixes stable → 50–90% savings on repeated system/doc blocks.
3. **Batch / off-peak APIs:** ~50% discount for evals, nightly summaries, and bulk ETL.
4. **Compaction:** Stay under context bloat & price cliffs (e.g., Grok 4.7 doubles at 200K prompts).

Search every single concept interactively inside **Dictionary (`#/dictionary`)**.

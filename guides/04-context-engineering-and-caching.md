---
title: Context Engineering & Prompt Caching
category: Architecture
order: 4
readTime: 4 min
summary: Making 1M-token windows fast, accurate, and affordable with prefix stability, 5m vs 1h prompt caching, progressive skill loading, and compaction.
updated: 2026-12-23
---

# Context Engineering & Prompt Caching

A **1M-token context window** is standard across flagships in late 2026 — **but stuffing everything into context is still a mistake.** More irrelevant tokens mean higher cost, slower time-to-first-token, and weaker signal attention ("context rot").

## The Context Pyramid (Load Least First)
1. **Always loaded (tiny):** `AGENTS.md` / `CLAUDE.md` house rules + system invariants + skill metadata (`name` + `description` only).
2. **On demand (medium):** Matching `skills/<name>/SKILL.md` body, targeted file slices, narrow search hits.
3. **Heavy / temporary (isolated):** Full logs, large test outputs, broad web/repo exploration → delegate to a **subagent** with its own context window and return only the distilled summary!

## Prompt Caching Rules That Save 50–80%

| Rule | Details |
|---|---|
| **Keep the prefix byte-identical** | Static instructions, tool schemas, and reference docs come FIRST; dynamic timestamps, user IDs, and latest messages go LAST. |
| **Never mutate system prompts mid-session** | On Claude 5.6, editing the system prompt mid-conversation breaks prefix checks (HTTP 400). Append new instructions as user/system messages at the tail. |
| **Match TTL to workload** | Use **1-hour cache TTL** on Claude Opus 5.6 if builds/tests run >5 minutes — cuts cost ~20–25% on long loops. |
| **Pass routing keys** | On Grok 4.7, always pass a consistent `prompt_cache_key` so turns hit the same cache-warm server. |
| **Watch price cliffs** | Grok 4.7 doubles from $2/$6 to $4/$12 at 200K input tokens — compact before crossing thresholds. |

## Safe Compaction Checklist
When long agent sessions approach your token or cost ceiling:
- Allocate enough compaction output headroom (e.g., **≥16,000 `max_tokens`** on Claude Opus 5.6; **64,000+ streamed** at `xhigh`/`max`).
- Preserve in the handoff brief: **(1) Goal & non-negotiables, (2) Decisions made & why, (3) Files changed + exact line references, (4) Open blockers / failing tests, (5) Next single step.**
- Drop stale tool dumps, repetitive diffs, and superseded dead-ends.

See the ready-to-use [`context-compactor`](../skills/context-compactor/SKILL.md) skill to automate clean session handoffs.

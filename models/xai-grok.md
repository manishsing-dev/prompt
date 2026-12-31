---
providerId: xai
title: xAI / SpaceXSI Grok 4.7
summary: Best practices for Grok 4.7, Grok Build, Responses API, encrypted reasoning persistence, and prompt caching keys.
updated: 2026-12-23
---

# xAI (SpaceXSI) Grok 4.7 — Usage & Prompting Guide

**Official docs:** [Grok 4.7 Developer Guide](https://docs.grok.com/developers/grok-4-7) · [Text Best Practices](https://docs.grok.com/developers/model-capabilities/text/best-practices) · [Prompt Caching](https://docs.grok.com/developers/advanced-api-usage/prompt-caching/best-practices)

## Current Lineup

| Model | Released | Context | API Price (In / Out per 1M) | Role & Sweet Spot |
|---|---|---|---|---|
| **Grok 4.7** (`grok-4.7`) | Sep 21, 2026 | 500K | $2 / $6 (<200K prompts)<br>$4 / $12 (≥200K prompts) | Coding agents (Grok Build), extended problem solving, knowledge work, real-time web/tool workflows. |

*Note: Image/video workflows have moved to the **Grok Imagine** API (`grok-imagine-image-2.0`, Imagine Video 1.5) — ignore older guides referencing "Aurora".*

## How to Get the Best Results on Grok 4.7

### 1. API Requirements (Don't Lose Performance or Cache Hits!)
- **Use the Responses API (`POST /v1/responses`)** — Chat Completions is deprecated.
- **Always pass `reasoning.encrypted_content` back unchanged** in the next request's `input` on multi-turn conversations so Grok keeps its reasoning state across turns.
- **Set a unique `prompt_cache_key` per conversation** (`x-grok-conv-id` header on legacy Chat Completions) and *only append* to conversation history — without it, requests scatter across cache-cold servers and you pay full input rate.
- **Set reasoning effort explicitly** on every request and log it alongside eval results.
- Watch the **200K prompt price cliff**: prompts crossing 200K tokens double from $2/$6 to $4/$12, so compact long agent loops aggressively.

### 2. Prompt Writing Style for Grok
From SpaceXSI's official prompting guidance:
- **Short bullets beat dense paragraphs.** Small wording tweaks can meaningfully change behavior — iterate with concise, direct clauses.
- **Plain English rules over symbolic logic.** Write `IF MORE THAN THREE FAILURES, ESCALATE` instead of pseudocode/boolean symbols.
- **Use uppercase sparingly** for critical invariants (`ALWAYS`, `NEVER`, `EVERY`).
- **Lead with concrete sample phrases** — Grok mirrors examples closely.
- **Control language explicitly** if you see unwanted language switching, and add a *Variety* rule if responses become repetitive.

## Common Pitfalls
- Sending multi-turn Grok 4.7 calls via legacy Chat Completions without `prompt_cache_key` or dropping `reasoning.encrypted_content`.
- Letting context drift past 200K tokens unnecessarily, doubling per-token cost.
- Using conflicting or ambiguous constraints — Grok degrades noticeably when rules contradict each other.

## Best Skills to Pair With Grok 4.7
- [`root-cause-debugger`](../skills/root-cause-debugger/SKILL.md)
- [`deep-code-review`](../skills/deep-code-review/SKILL.md)
- [`context-compactor`](../skills/context-compactor/SKILL.md)

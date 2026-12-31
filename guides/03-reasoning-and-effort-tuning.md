---
title: Reasoning & Effort Tuning
category: Optimization
order: 3
readTime: 4 min
summary: How to control thinking budgets, avoid silently truncated outputs, use persistent reasoning, and handle temperature caveats across providers.
updated: 2026-12-23
---

# Reasoning & Effort Tuning

In 2026, almost every frontier model exposes **reasoning / thinking effort** as a first-class API dial. Getting this dial wrong is the #1 cause of either runaway API bills or mysteriously truncated/wrong answers.

## Provider Control Map

| Provider / Model | Primary Reasoning Knob | Key Caveat |
|---|---|---|
| **Claude Opus 5.6 / Fable 5.2** | `output_config.effort` (`low` → `medium` → `high` → `xhigh`/`max`) | Thinking counts toward `max_tokens`. Use `128000` + streaming for agentic coding. Levels shifted vs Opus 5.5 — re-test! |
| **GPT-6.3 Astra / GPT-6.2 Sol** | Reasoning effort + **Persistent reasoning** (Astra, up to 24h) | Astra drops legacy `mode: "pro"` and `service_tier: "ultrafast"`. |
| **Gemini 4** | Thinking levels + thought signatures | Reserve output room on long reports by supplying an explicit section outline. Preserve thought signatures in multi-turn tool loops. |
| **Grok 4.7** | Explicit reasoning effort per request | Always echo `reasoning.encrypted_content` back unchanged in multi-turn Responses API calls. |
| **DeepSeek-V4.1-Flash** | `reasoning_effort` integer `1–100` | **Thinking mode ignores `temperature`, `presence_penalty`, `frequency_penalty`.** Disable thinking mode when you need `temperature=0`! |

## Practical Effort Calibration Matrix

| Task Type | Recommended Effort | Why |
|---|---|---|
| Routing, classification, tag extraction | `low` (or thinking off) | Fast, cheap, deterministic when paired with strict schema |
| Everyday coding, PR explanation, drafting | `medium` | Best latency/quality balance |
| Complex debugging, architecture, security review | `high` | Catches subtle interactions and edge cases |
| Hard math, formal proofs, multi-hour agent loops | `max` / `xhigh` / Persistent | Worth the spend when failure costs engineering hours |

## Three Golden Rules for Thinking Models
1. **Always inspect `stop_reason` / truncation:** If hidden reasoning consumes 90% of `max_tokens`, your final answer cuts off silently or returns empty.
2. **Never demand raw hidden chain-of-thought in the visible answer:** On modern models (notably Claude 5.6), prompting the model to dump its internal reasoning into prose can trigger `reasoning_extraction` refusals. Ask for *concise rationale, assumptions, and verifiable evidence* instead.
3. **Force step-by-step arithmetic when effort is low/medium:** If you ask for a bare number at lower effort, models occasionally skip steps — instruct them to compute in thinking or via a code/calculator tool first.

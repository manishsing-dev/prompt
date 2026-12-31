---
providerId: openai
title: OpenAI GPT-6 Family (Astra, Sol, Terra, Luna) & gpt-oss
summary: Prompting GPT-6.3 Astra and GPT-6.2 Sol via the Responses API, persistent reasoning, verification rules, and migration gotchas.
updated: 2026-12-23
---

# OpenAI GPT-6 & gpt-oss — Usage & Prompting Guide

**Official docs:** [Models](https://developers.openai.com/api/docs/models) · [Using GPT-6.3](https://developers.openai.com/api/docs/guides/latest-model) · [Prompt Engineering](https://developers.openai.com/api/docs/guides/prompt-engineering) · [Reasoning Models](https://developers.openai.com/api/docs/guides/reasoning)

## Current Lineup (All GPT-6 Flagships: 1.05M Context · 128K Max Output)

| Model | Released | API Price (In / Out per 1M) | Role & Sweet Spot |
|---|---|---|---|
| **GPT-6.3 Astra** (`gpt-6.3-astra`) | Dec 11, 2026 | $8 / $40 | **Flagship for hardest coding & autonomous work.** #1 on Terminal-Bench 4.1 (71.72%), AA Index: 61. Adds Persistent reasoning (up to 24h) + native Audio & Video understanding. |
| **GPT-6.2 Sol** (`gpt-6.2-sol`) | Nov 17, 2026 | $2 / $10 | **Go-to everyday model.** Strong intelligence/cost balance; lowest per-test cost ($1.13) inside TB 4.1 top 11. |
| **GPT-6.1 Terra** | Oct 26, 2026 | $1 / $5 | Fast visual reasoning, computer use, and crisp writing. |
| **GPT-6 Luna** | Sep 22, 2026 | $0.10 / $0.50 | Most efficient GPT-6 tier for high-volume extraction, routing, and triage. |
| **gpt-oss-120b / gpt-oss-20b** | Aug 2025 | Apache 2.0 (self-host) | Open-weight 128K-context options when you need local/on-prem weights. |

*Note: Older ChatGPT-era names (GPT-4o, GPT-4.1, GPT-5.6 Sol/Terra) have been progressively retired in ChatGPT and Codex.*

## How to Get the Best Results on GPT-6

### 1. Strip Over-Prescriptive Instructions First
OpenAI's official GPT-6.3 guidance explicitly recommends starting from your existing prompt and **removing broad formatting, coding-style, and frontend-design rules one at a time**. Over-specified rules from older GPT generations frequently constrain Astra and degrade output. Keep only genuine product conventions, contracts, and required output schemas.

### 2. Use the Responses API & Clean Migration Settings
- **Remove `mode: "pro"`** inside the `reasoning` object — `gpt-6.3-astra` does not support Pro mode (standard mode is default).
- **Replace `service_tier: "ultrafast"`** with `"fast"` or omit it (updating saved agents/sessions atomically so `ultrafast` doesn't persist and error).
- Leverage **Persistent reasoning** for marathon engineering, scientific, or debugging problems where letting Astra run autonomously (testing hypotheses across attempts, up to 24h) beats single-shot prompting.

### 3. Official GPT-6.3 Prompting Patterns
- **Independent judgment (fight sycophancy):** Tell the model to evaluate user challenges on their merits — defend sound reasoning, investigate uncertainty, and acknowledge + fix actual mistakes cleanly.
- **Task completion & verification:** For unsupervised runs, always specify *how to verify the result* (tests, assertions, build checks). If one part is blocked, finish the unblocked parts and report exactly what remains and why.
- **Progress updates:** Set cadence explicitly (e.g., brief commentary when starting a phase or roughly every ~60s during ongoing work) and tell it to stay quiet while nothing changes.
- **Audience separation ("Writing for others"):** Distinguish *internal background context* from *facts intended for the external recipient* so internal notes never leak into customer emails or memos.
- **Delimiting sections:** Place high-priority instructions at the top and separate data chunks clearly using `###` headers or triple quotes (`"""`).

### 4. Native Audio & Video (GPT-6.3 Astra)
- Send audio directly rather than pre-transcribing — Astra picks up tone shifts, pauses, and background acoustics transcripts lose.
- Pass video directly so the model can inspect keyframes agentically at variable frame rates while encoding frames efficiently.

## Common Pitfalls
- Migrating `gpt-6.2-astra` → `gpt-6.3-astra` while leaving `mode: "pro"` or `service_tier: "ultrafast"` enabled.
- Running GPT-6.3 Astra ($8/$40) for routine CRUD/triage tasks that GPT-6.2 Sol ($2/$10) or GPT-6 Luna ($0.10/$0.50) handle at 4–80× lower cost.
- Forgetting to include verification commands in autonomous Codex / Agents API sessions.

## Best Skills to Pair With GPT-6
- [`spec-driven-feature-builder`](../skills/spec-driven-feature-builder/SKILL.md)
- [`root-cause-debugger`](../skills/root-cause-debugger/SKILL.md)
- [`eval-suite-designer`](../skills/eval-suite-designer/SKILL.md)
- [`model-router`](../skills/model-router/SKILL.md)

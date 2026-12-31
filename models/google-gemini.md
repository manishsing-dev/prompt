---
providerId: google
title: Google Gemini 4 (Carbon, Neon, Helium) & Gemma 4
summary: Prompting Gemini 4 thinking models, system instructions, grounding context, multishot patterns, and open-weight Gemma 4.
updated: 2026-12-23
---

# Google Gemini 4 & Gemma 4 — Usage & Prompting Guide

**Official docs:** [Gemini Models](https://aistudio.google.com/docs/models) · [Prompt Design Strategies](https://aistudio.google.com/docs/prompting-strategies) · [Thinking Prompting Guide](https://docs.cloud.google.com/gemini/platform/models/capabilities/thinking/prompting-guide) · [Gemini Agent Prompt Guide](https://cloud.google.com/gemini/resources/prompt-guide)

## Current Lineup

| Model | Released | Weights | Context | API Price (In / Out per 1M) | Role & Sweet Spot |
|---|---|---|---|---|---|
| **Gemini 4 Carbon** | Nov 10, 2026 | Closed | Not stated | $4 / $20 | Strongest Google model for hardest coding and deep research (TB 4.1: 64.14%, tied #5 overall). |
| **Gemini 4 Neon** | Nov 18, 2026 | Closed | 1M (reported) | $3 / $15 | Balanced tier between Helium and Carbon (AA Index: 59, TB 4.1: 63.64% Vals / 65.2% Google). |
| **Gemini Helium** | Dec 18, 2026 | Closed | 1M | $1.50 / $7.50 | Fast replacement for `Gemini 4 Hydrogen` at the same price (AA Index: 55 vs 50). |
| **Gemma 4** | Apr 2, 2026 | Open (Apache 2.0) | Up to 256K | Self-host | Four sizes: `E2B`, `E4B`, `26B MoE`, `31B dense` for local/private workloads. |

*Deprecation note: `Gemini 4 Argon` (Oct 2026) is deprecated; API requests route to **Gemini 4 Carbon** at Carbon rates.*

## How to Get the Best Results on Gemini 4

### 1. Start Broad, Then Constrain Thinking With Structure
From Google's official Thinking Prompting Guide:
- Begin with clear, outcome-oriented instructions and inspect the model's reasoning trace (in AI Studio / API thought summaries) on representative inputs.
- If long-form outputs consume too much thinking budget, **provide an explicit numbered report outline** (`1. ... 2.1 ... 2.2 ...`) so the model allocates fewer tokens planning structure and more tokens producing thorough output.

### 2. Separate System Instructions vs User Turn
Put persistent **persona, tone, verification rules, and output formatting** in `system_instruction`, leaving the user turn cleanly for the task, attached media, and data.

### 3. Point Explicitly to Grounding Context
In Workspace / Agent workflows, never say *"find the sales report"* — explicitly name the source and scope:
> "Find the Q3 2026 North America sales report in Drive and compare our flagship product line against Q2."

When passing multimodal inputs (PDFs, images, audio, video, code repos), place instructions cleanly *after* large reference blocks or delineate them clearly, and tell the model what to verify.

### 4. Use Few-Shot Examples + Reflection Steps
- **Multishot + Thinking** boosts format compliance and accuracy substantially on extraction/classification tasks — 2–3 crisp `Input → Output` examples beat paragraphs of prose rules.
- **Verification & reflection:** Ask Gemini to verify key factual claims, cite sources explicitly, and review its own assumptions before emitting the final answer.
- **Corrective steering:** If a thought trace focuses on the wrong dimension (e.g., habitat instead of morphology), add an explicit negative redirect: *"Previous attempt focused on X. Disregard X and focus on Y."*

### 5. Thought Signatures in Multi-Turn / Tool Loops
When building multi-turn agentic apps using the Gemini API, preserve **thought signatures** across turns so reasoning state remains coherent across tool calls and follow-up messages.

## Common Pitfalls
- Still targeting `gemini-4-argon` or `hydrogen` when Carbon / Helium supersede them.
- Writing vague prompts across connected tools (Drive, Docs, Jira, search) without naming the system or document.
- Skipping explicit output outlines for long reports, letting thinking tokens eat output headroom.

## Best Skills to Pair With Gemini 4
- [`research-synthesizer`](../skills/research-synthesizer/SKILL.md)
- [`structured-data-extractor`](../skills/structured-data-extractor/SKILL.md)
- [`context-compactor`](../skills/context-compactor/SKILL.md)

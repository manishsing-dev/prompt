---
providerId: deepseek
title: DeepSeek (V4.1-Flash & V4-Pro)
summary: Open-weight 552B MoE with 1M context, 384K max output, continuous reasoning_effort 1-100, and critical temperature caveats.
updated: 2026-12-23
---

# DeepSeek V4.1-Flash & V4-Pro — Usage & Prompting Guide

**Official docs:** [DeepSeek API Models & Pricing](https://api-docs.deepseek.com/quick_start/pricing/) · [DeepSeek-V4.1-Flash on Hugging Face](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash) · [DeepSeek Prompt Engineering Guide](https://deepseekai.guide/tutorials/deepseek-prompt-engineering/)

## Current Lineup

| Model | API ID | Weights | Context / Max Output | API Price (Peak In / Out per 1M) | Notes |
|---|---|---|---|---|---|
| **DeepSeek-V4.1-Flash** (`1214` update Dec 14, 2026) | `deepseek-flash` | Open (HF) | 1M / **384K** | $0.30 / $1.20 *(half off-peak!)* | 552B MoE (8B active prompt / 16B active output). Vision, thinking & non-thinking, JSON output, tool use. |
| **DeepSeek-V4-Pro** | `deepseek-v4-pro` | Phasing out | 1M | Legacy | API routes V4-Pro traffic to V4.1-Flash until V4.1-Pro launches. |

*Reality check: **DeepSeek R2** has not been officially released as of December 2026 — ignore unofficial checkpoints claiming to be R2.*

## How to Get the Best Results on DeepSeek-V4.1-Flash

### 1. Understand Thinking Mode Parameter Caveats (Critical!)
This trips up almost everyone migrating from standard OpenAI-compatible APIs:
- **`reasoning_effort` is continuous (`1–100`).** Official coding/math benchmarks evaluate at `reasoning_effort=100` (`temperature=1.0`, `top_p=0.95`). Scale lower for fast Q&A and extraction.
- **In Thinking Mode (default), `temperature`, `presence_penalty`, and `frequency_penalty` are silently ignored** — setting them won't error, they just do nothing!
- To make `temperature` actually apply (e.g., `temp=0` for strict extraction or determinism testing), **explicitly disable thinking mode** first.
- `top_p` behavior differs by model: on `deepseek-flash`, `top_p` applies in thinking mode (recommended `0.95–1.0`); on `v4-pro`, it only applies in non-thinking mode.

### 2. Prompt Structure for V4.1 Thinking
- State the **goal, hard constraints, input data, and exact output schema** cleanly and unambiguously. Do not micromanage step-by-step chain-of-thought inside the user message when thinking mode is enabled.
- Because `1214` improved coding, computer use, and math over earlier snapshots, short clear prompts work well — no need for verbose persona fluff.
- **Budget `max_tokens` generously** (up to 384K output headroom!) so reasoning tokens never starve the final code or JSON block.

### 3. Production Testing Recipe
Before shipping a DeepSeek prompt:
1. Disable thinking mode and run **5× at `temperature=0`** — if outputs vary wildly, your prompt is ambiguous, not the model.
2. Test adversarial inputs (empty string, huge doc, non-English, embedded prompt injection).
3. Use off-peak API scheduling for batch evaluation/processing to cut token cost in half (`~$0.15 / $0.60`).
4. Check data residency/hosting requirements if sending regulated/enterprise data (self-host HF weights if required).

## Common Pitfalls
- Trying to tune creativity or determinism via `temperature` while thinking mode is left on.
- Leaving `max_tokens: 2048` on complex math/coding calls, cutting off the answer mid-thought.
- Still calling retired IDs (`deepseek-v4-flash`, `deepseek-v4-flash-vision-exp`, or `r1`).

## Best Skills to Pair With DeepSeek
- [`structured-data-extractor`](../skills/structured-data-extractor/SKILL.md)
- [`eval-suite-designer`](../skills/eval-suite-designer/SKILL.md)
- [`spec-driven-feature-builder`](../skills/spec-driven-feature-builder/SKILL.md)

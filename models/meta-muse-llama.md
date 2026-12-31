---
providerId: meta
title: Meta Muse (Wonder, Ember 1.1, Spark 1.1) & Llama 4
summary: Navigating Meta's shift to proprietary Muse API models, ultra-cheap Ember 1.1 subagents, and open-weight Llama 4 Scout/Maverick.
updated: 2026-12-23
---

# Meta Muse & Llama 4 — Usage & Prompting Guide

**Official docs:** [Meta AI Developer Portal (Llama)](https://dev.meta.ai/llama) · [Meta Llama on Hugging Face](https://huggingface.co/meta-llama)

## Understanding Meta's Two-Track Lineup
In 2026, Meta Superintelligence Labs launched the **proprietary, API-only Muse family** for frontier tasks, while open-weight **Llama 4** remains the latest downloadable Llama generation (no Llama 5 has shipped as of Dec 2026).

| Model | Released | Weights | Context | API Price (In / Out per 1M) | Role & Sweet Spot |
|---|---|---|---|---|---|
| **Muse Wonder** | Oct 12, 2026 | Closed (API) | Not stated | $4 / $20 (reported) | Meta's most capable general/multimodal flagship. |
| **Muse Ember 1.1** | Dec 8, 2026 | Closed (API) | 1M | **$0.07 / $0.35** | **Cheapest major 1M model.** Explicitly built as a fast, ultra-low-cost subagent. |
| **Muse Spark 1.1** | Jul 9, 2026 | Closed (API) | 1M | API-tier | Mid-generation Muse workhorse. |
| **Llama 4 Scout / Maverick** | Apr 5, 2025 | Open (Llama 4 License) | Long | Self-host | Latest open-weight Llama models (`Scout 17B-16E`, `Maverick 17B-128E`). |

## How to Get the Best Results

### Using Muse Ember 1.1 as a Subagent Fleet
At **$0.07 input / $0.35 output**, Ember 1.1 costs over 100× less per input token than flagship models like GPT-6.3 Astra ($8). The winning pattern:
- **Orchestrator (Opus 5.6 / GPT-6.3 Astra)** breaks a massive codebase, log dump, or research corpus into 20–100 small bounded tasks.
- **Worker subagents (Muse Ember 1.1)** run in parallel with tight JSON schemas, clear pass/fail checklists, and narrow context slices — returning compact findings to the orchestrator.

### Prompting Tips for Meta Models (Muse & Llama 4)
- Keep instructions **explicit, structured with clean Markdown headings**, and include one concrete output example for JSON/extraction subagent tasks.
- On Llama 4 open-weight deployments (vLLM/Ollama/Bedrock), verify the exact chat template and tool-calling parser shipped with the model card rather than guessing stop tokens.
- For subagent tasks, instruct the worker to output `"INSUFFICIENT_EVIDENCE"` instead of guessing when a chunk lacks the answer.

## Common Pitfalls
- Asking an ultra-cheap subagent (Ember 1.1) to make subtle architectural or legal judgment calls without an orchestrator review pass.
- Assuming Llama 5 exists when planning self-hosted roadmaps — compare **Kimi K3.1 Pro**, **DeepSeek-V4.1-Flash**, **Qwen4-35B-A3B**, **Mistral Large 4**, and **Gemma 4** if you need 2026 open weights.

## Best Skills to Pair With Meta Muse
- [`model-router`](../skills/model-router/SKILL.md)
- [`structured-data-extractor`](../skills/structured-data-extractor/SKILL.md)
- [`context-compactor`](../skills/context-compactor/SKILL.md)

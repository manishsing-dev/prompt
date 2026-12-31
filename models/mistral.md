---
providerId: mistral
title: Mistral AI (Large 4 & Mistral 5 Flash)
summary: European open-weight frontier models with strong multilingual coverage, structured outputs, and commercial licensing nuances.
updated: 2026-12-23
---

# Mistral AI — Usage & Prompting Guide

**Official docs:** [Mistral Models](https://docs.mistral.ai/models) · [Mistral Research](https://mistral.ai/research/)

## Current Lineup

| Model | Released | Weights | Context | API Price (In / Out per 1M) | Role & Sweet Spot |
|---|---|---|---|---|---|
| **Mistral Large 4** | Oct 6, 2026 (preview) | Open (Mistral lic.) | Not stated | $0.70 / $2.10 | 1T-parameter open-weight European flagship. Replaces deprecated `Mistral Large 3`. |
| **Mistral 5 Flash** | Dec 17, 2026 (preview) | Open (Mistral lic.) | 1M | $0.21 / $0.60 | 422B total / 24B active MoE (AA Index: 37, TB 4.1: 46.97%). Ultra-fast 1M-context option. |

*License note:* Check Mistral's custom open-weight license — organizations with annual revenue **above $1B** require a separate commercial agreement for `Mistral 5 Flash`. Older models like `Devstral 2` and `Mistral Large 3` are deprecated; migrate to **Large 4** / **Mistral 5 Flash** / **Medium 3.5** as applicable in Mistral's docs.

## How to Get the Best Results
- **Multilingual & EU sovereign stacks:** Mistral excels in European languages and EU-hosted compliance deployments — specify exact language variant, tone register, and regulatory framing.
- **Structured outputs & tool calling:** Use schema-enforced structured outputs rather than regex-parsing prose.
- **Concise directive prompts:** Short system instructions paired with explicit bullet requirements and 1–2 examples outperform sprawling prose prompts.
- **Cost-optimized pipelines:** Route bulk triage, summarization, and document indexing to `Mistral 5 Flash` ($0.21/$0.60), escalating complex reasoning to `Large 4` or closed flagships.

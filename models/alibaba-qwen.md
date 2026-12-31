---
providerId: alibaba
title: Alibaba Qwen (Qwen4-Max, Qwen4-35B-A3B, Qwen3.8)
summary: Using Qwen4-Max on Alibaba Cloud and open-weight Qwen4-35B-A3B / Qwen3.8 models for multilingual, vision, and on-device workflows.
updated: 2026-12-23
---

# Alibaba Qwen — Usage & Prompting Guide

**Official docs:** [Qwen Research](https://qwen.ai/research) · [Qwen on Hugging Face](https://huggingface.co/Qwen) · [Qwen4 On-Device Blog](https://huggingface.co/blog/qwen4)

## Current Lineup

| Model | Released | Weights | Context | API Price (In / Out per 1M) | Role & Sweet Spot |
|---|---|---|---|---|---|
| **Qwen4-Max** | Nov 16, 2026 | Closed (Cloud) | 1M | $1.50 / $4.50 (intl) | 2.4T backbone with native vision and 1M context (AA Index: 39, TB 4.1: 49.49%). |
| **Qwen4-35B-A3B** | Dec 4, 2026 | Open (HF) | Not stated | Self-host | On-device / efficient MoE bringing Qwen4 architecture to local hardware. |
| **Qwen3.8 (2.4T-A95B / 27B)** | Aug 2026 | Open (HF) | Not stated | Self-host | Flagship open-weight Qwen3.8 line on Hugging Face. |

*Bonus media line:* **Qwen-Image-3.5** (Dec 30, 2026) leads Alibaba's image generation/iterative editing stack; **Qwen3.8-LiveTranslate** targets real-time spoken translation.

## How to Get the Best Results
- **Multilingual superpower:** Qwen models excel across English, Chinese, and Asian/European multilingual tasks — explicitly name the target script, formality register, and glossary terms when translating or localizing.
- **Vision + structured docs:** Pair Qwen4-Max with explicit table/JSON output specs when extracting structured fields from screenshots, invoices, or charts.
- **Self-hosted MoE hygiene (`Qwen4-35B-A3B`, `Qwen3.8`):** Use the official `sglang` / `vLLM` serving recipes and exact tokenizer chat template from the Hugging Face model card to avoid broken tool-call tags.
- **Hybrid routing:** Use **Qwen4-35B-A3B** locally for private/offline code completion and triage; escalate hard multi-file engineering to Claude Opus 5.6, GPT-6.3 Astra, or Kimi K3.1 Pro.

## Common Pitfalls
- Assuming Qwen4-Max weights are downloadable — Alibaba kept `Qwen4-Max` closed and open-sourced smaller Qwen4 tiers like `Qwen4-35B-A3B`.
- Leaving out target locale conventions on CJK/multilingual business writing.

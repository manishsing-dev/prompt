# AI Models Wiki (December 2026 Snapshot)

> **Snapshot date:** December 23, 2026. Pricing lists standard API rates per 1M tokens (input / output) before caching or batch discounts. Always confirm latest model IDs and prices on the vendor's docs before shipping to production.

This index maps the major closed and open-weight foundation model families in late 2026 — **what each model is actually best at**, **how to prompt and configure it properly**, and **where teams waste tokens or hit pitfalls**.

## Quick Comparison Matrix

| Provider | Model | Weights | Context | API Price (In / Out) | Best Use Case | Deep Dive |
|---|---|---|---|---|---|---|
| Anthropic | Claude Opus 5.6 | Closed | 1M | $4 / $20 | #1 AA Index (65); default flagship for coding, writing & reasoning | [Anthropic Claude](./anthropic-claude.md) |
| Anthropic | Claude Fable 5.2 | Closed | 1M | $8 / $40 | Long-horizon agentic work & hardest reasoning | [Anthropic Claude](./anthropic-claude.md) |
| Anthropic | Claude Sonnet 5.6 | Closed | 1M | $2 / $10 | Near-flagship speed/cost sweet spot | [Anthropic Claude](./anthropic-claude.md) |
| Anthropic | Claude Haiku 5.5 | Closed | 1M | From $0.10 / $0.50 | Classification, routing, high-volume extraction | [Anthropic Claude](./anthropic-claude.md) |
| OpenAI | GPT-6.3 Astra | Closed | 1.05M | $8 / $40 | #1 Terminal-Bench 4.1 (71.72%); persistent reasoning, audio/video | [OpenAI GPT-6](./openai-gpt6.md) |
| OpenAI | GPT-6.2 Sol | Closed | 1.05M | $2 / $10 | Cost-efficient daily workhorse & budget coding | [OpenAI GPT-6](./openai-gpt6.md) |
| OpenAI | GPT-6.1 Terra | Closed | 1.05M | $1 / $5 | Visual reasoning, computer use, snappy writing | [OpenAI GPT-6](./openai-gpt6.md) |
| OpenAI | GPT-6 Luna | Closed | 1.05M | $0.10 / $0.50 | Ultra-efficient triage & high-volume jobs | [OpenAI GPT-6](./openai-gpt6.md) |
| Google | Gemini 4 Carbon | Closed | Not stated | $4 / $20 | Deep research & complex coding (TB 4.1: 64.14%) | [Google Gemini](./google-gemini.md) |
| Google | Gemini 4 Neon | Closed | 1M (reported) | $3 / $15 | Balanced multimodal & coding (AA Index 59) | [Google Gemini](./google-gemini.md) |
| Google | Gemini Helium | Closed | 1M | $1.50 / $7.50 | Fast agentic workflows (replaces Hydrogen) | [Google Gemini](./google-gemini.md) |
| Google | Gemma 4 | Open (Apache 2.0) | Up to 256K | Self-host | Local / edge / private deployment (E2B–31B) | [Google Gemini](./google-gemini.md) |
| xAI | Grok 4.7 | Closed | 500K | $2 / $6 (<200K) | Coding via Grok Build, knowledge work, Responses API | [xAI Grok](./xai-grok.md) |
| Meta | Muse Wonder | Closed | Not stated | $4 / $20 (reported) | Proprietary flagship via Meta Model API | [Meta Muse & Llama](./meta-muse-llama.md) |
| Meta | Muse Ember 1.1 | Closed | 1M | $0.07 / $0.35 | Lowest-cost subagents & massive parallel fan-out | [Meta Muse & Llama](./meta-muse-llama.md) |
| DeepSeek | DeepSeek-V4.1-Flash | Open | 1M (384K out) | $0.30 / $1.20* | Ultra-low-cost open MoE (*half price off-peak) | [DeepSeek](./deepseek.md) |
| Alibaba | Qwen4-Max | Closed | 1M | $1.50 / $4.50 | Native vision 2.4T backbone on Alibaba Cloud | [Alibaba Qwen](./alibaba-qwen.md) |
| Alibaba | Qwen4-35B-A3B | Open | Not stated | Self-host | Compact on-device/private Qwen4 MoE | [Alibaba Qwen](./alibaba-qwen.md) |
| Moonshot | Kimi K3.1 Pro | Open | 1.05M | ¥13 / ¥68 | Top open-weight coding agent (TB 4.1: 64.14%) | [Moonshot Kimi](./moonshot-kimi.md) |
| Moonshot | Kimi K3.2 Flash | Pending | 1M | $0.30 / $1.20 (ann.) | Fast low-cost Flash tier (rolling out) | [Moonshot Kimi](./moonshot-kimi.md) |
| Mistral | Mistral Large 4 | Open (Mistral lic.) | Not stated | $0.70 / $2.10 | 1T open-weight European flagship | [Mistral AI](./mistral.md) |
| Mistral | Mistral 5 Flash | Open (Mistral lic.) | 1M | $0.21 / $0.60 | Fast 422B/24B MoE with 1M context | [Mistral AI](./mistral.md) |
| Z.ai | GLM-5.4 | Open (Z.ai lic.) | 1M | $1.40 / $4.40 | Self-hostable 1M-context reasoning/coding | [Other Major Labs](./zai-minimax-cohere.md) |
| MiniMax | MiniMax-M4 | Pending | 1M | $0.80 / $3.10 | 2.74T/66B MoE, strong AA value (43) | [Other Major Labs](./zai-minimax-cohere.md) |
| Cohere | Command A+ | Open (Apache 2.0) | 128K | Self-host / API | Enterprise RAG & grounded citations | [Other Major Labs](./zai-minimax-cohere.md) |

## Pick by Job in 10 Seconds

- **Hardest reasoning & synthesis:** Claude Opus 5.6 → fallback Claude Fable 5.2
- **Autonomous CLI / software engineering agents:** GPT-6.3 Astra → runner-up Claude Opus 5.6 (or GPT-6.2 Sol for budget)
- **Best near-flagship value:** Claude Sonnet 5.6 ($2/$10) or Gemini 4 Neon ($3/$15)
- **Cheapest high-volume / parallel subagents:** Muse Ember 1.1 ($0.07/$0.35), GPT-6 Luna ($0.10/$0.50), Claude Haiku 5.5, or DeepSeek-V4.1-Flash off-peak
- **Best open weights for coding:** Kimi K3.1 Pro (64.14% TB 4.1) or DeepSeek-V4.1-Flash (552B MoE, 384K output)
- **Local / laptop / edge (Apache 2.0):** Gemma 4, Qwen4-35B-A3B, or `gpt-oss-20b`

See [Model Selection & Router Guide](../guides/02-model-selection-router.md) for the complete decision framework.

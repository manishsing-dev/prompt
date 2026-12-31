---
providerId: other
title: Other Major Labs (Z.ai GLM-5.4, MiniMax-M4, Cohere, Microsoft, Amazon)
summary: Quick reference for GLM-5.4, MiniMax-M4, Cohere Command A+, Microsoft MAI-Thinking-1, and Amazon Nova 2 Lite.
updated: 2026-12-23
---

# Other Major Labs — Quick Reference Guide

Several specialist and cloud labs ship strong late-2026 models worth including in a smart evaluation set:

| Lab | Model | Released | Weights / License | Context | API Price (In / Out) | Best Fit |
|---|---|---|---|---|---|---|
| **Z.ai** | **GLM-5.4** | Nov 23 (API Dec 2; weights Dec 23, 2026) | Open (Z.ai lic.*) | 1M | $1.40 / $4.40 | Open-weight 1M reasoning/coding (AA: 37, TB 4.1: 39.90%). |
| **MiniMax** | **MiniMax-M4** | Dec 3, 2026 | Weights promised | 1M | $0.80 / $3.10 | 2.74T / 66B active MoE; strong value (AA: 43, TB 4.1: 44.95%). |
| **Cohere** | **Command A+** | May 20, 2026 | **Apache 2.0** | 128K | Self-host / API | 218B MoE purpose-built for enterprise RAG, grounded citations & private search. |
| **Microsoft** | **MAI-Thinking-1** | Aug 12, 2026 (preview) | Not disclosed | 256K | Microsoft Foundry | Azure-native reasoning workflows & enterprise governance. |
| **Amazon** | **Nova 2 Lite** | Dec 2, 2025 | Closed (Bedrock) | 1M | Bedrock rates | Multimodal workloads tightly integrated into AWS IAM/Bedrock. |

*\*GLM-5.4 license requires model-access resellers earning >$1B/year to pass a Z.ai security review before commercial resale.*

## Usage Notes
- **RAG & citation accuracy (`Command A+`):** Pass retrieved chunks with stable document IDs and explicitly forbid extrapolating beyond cited passages.
- **Cloud-bound enterprise workloads (`MAI-Thinking-1`, `Nova 2 Lite`):** Great when procurement, VPC peering, or compliance boundaries restrict traffic to Azure Foundry or AWS Bedrock — always run your own eval suite against Claude/GPT/Gemini on identical tasks to quantify quality gaps.
- **Value MoE (`MiniMax-M4`, `GLM-5.4`):** Treat as candidate worker tiers once you have repeatable evals — benchmark cost-per-*passing*-task, not just per-token list price.

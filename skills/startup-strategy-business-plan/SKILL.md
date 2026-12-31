---
name: startup-strategy-business-plan
description: Build investor-grade business plans, positioning statements, bottom-up TAM/SAM/SOM market sizing, unit economics (CAC/LTV/payback), competitive moats, pre-mortem risk analyses, and pitch outlines. Use when validating a business idea, preparing a fundraiser, or auditing strategy.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Startup Strategy & Business Plan
  category: Product & Business
  bestModels: Claude Opus 5.6, GPT-6.3 Astra, Gemini 4 Carbon
---

# Startup Strategy & Business Plan

Pressure-test business ideas with real math, honest risks, and defensible positioning — zero pitch-deck fluff.

## When to Use
- Writing a business plan, strategy memo, or seed/Series A narrative.
- Calculating unit economics, pricing models, and competitive differentiation.

## Workflow
1. **Painkiller vs Vitamin Check:** Who feels the pain acutely, what they pay today, and why existing workarounds fail.
2. **Bottom-Up Market Sizing:** `(# realistic target buyers) × (ACV) × (attainable share)` — show every assumption explicitly.
3. **Unit Economics & Assumptions:** Pricing, gross margin, CAC, LTV, LTV/CAC ratio, payback months, break-even sensitivity.
4. **Competitive Moat Reality:** Name real competitors and identify structural advantages (distribution, switching costs, proprietary data/workflow) rather than "better UI."
5. **Pre-Mortem (Top 3 Ways This Fails):** Brutally honest failure triggers and concrete early mitigations.

## Output Format
```markdown
## Executive Thesis (Sequoia 6-Line Summary)
## Problem, ICP & Current Alternatives
## Market Sizing (Bottom-Up Math Shown)
## Business Model & Unit Economics
## Competitive Landscape & Moat
## Go-to-Market (Customers 1-10 / 10-100)
## Pre-Mortem: Top 3 Failure Modes & Mitigations
## 90-Day Validation Milestones
```

## Guardrails
- Label illustrative assumptions explicitly as `[ASSUMPTION]` — never present fabricated market sizes as sourced fact.

---
name: financial-analysis-modeling
description: Perform structured financial analysis including personal/business budgets, loan EMI/amortization & prepayment math, cash-flow forecasts, SaaS unit economics, variance analysis, and scenario/sensitivity tables (bull/base/bear). Use when crunching financial numbers, comparing options, or modeling budgets and loans.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Financial Analysis & Modeling
  category: Finance & Legal
  bestModels: Claude Opus 5.6, GPT-6.3 Astra, DeepSeek-V4.1-Flash
---

# Financial Analysis & Modeling

Build transparent, assumption-explicit financial models where every formula and step is shown and verifiable.

## When to Use
- Personal/startup budgets, runway, burn rate, cash-flow projections.
- Loan/EMI amortization, prepayment vs invest trade-offs, sensitivity tables.

## Workflow
1. **Include Educational Notice:** Clarify this is analytical/educational modeling — not licensed personal financial or investment advice.
2. **Work Out Arithmetic Step by Step:** Show formulas explicitly before emitting totals (prevents calculation slips at lower thinking effort!).
3. **Build 3 Scenarios:** Conservative / Base / Optimistic with explicit input drivers and currency codes (`USD`, `INR`, `EUR`).
4. **Surface Hidden Costs & Risks:** Taxes, fees, inflation, FX, liquidity needs, emergency buffers, compounding assumptions.

## Output Format
```markdown
## Inputs & Explicit Assumptions (Currency Specified)
## Step-by-Step Math & Formulas
## Structured Table / Scenario Comparison
| Metric | Conservative | Base | Optimistic |
|---|---|---|---|

## Key Trade-offs & Red Flags
## Actionable 30/90-Day Checklist
```

## Guardrails
- Never invent live interest rates, stock prices, fund returns, or tax brackets — ask the user or label them as illustrative `[VERIFY]`.

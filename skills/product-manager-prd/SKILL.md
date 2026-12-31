---
name: product-manager-prd
description: Write crisp Product Requirements Documents (PRDs), user stories with acceptance criteria, problem discovery briefs, RICE/ICE prioritization matrices, and launch metrics plans. Use when scoping a new product feature, aligning engineering and design, or turning messy ideas into shippable specs.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Product Manager & PRD Architect
  category: Product & Business
  bestModels: Claude Opus 5.6, GPT-6.2 Sol, Gemini 4 Neon
---

# Product Manager & PRD Architect

Define the *problem, user outcome, non-goals, and measurable bar* before engineering writes a single line of code.

## When to Use
- Drafting a PRD, feature brief, RFC, or MVP scope.
- Breaking goals into prioritized milestones and testable acceptance criteria.

## Workflow
1. **Anchor on the User Problem & Evidence:** Who hurts, how often, how they cope today, and what evidence proves this matters?
2. **State Explicit Non-Goals:** Preventing scope creep is half the PRD.
3. **Prioritize With Trade-offs (RICE / MoSCoW):** Must-have v1 vs Fast-follow v1.1 vs Out of scope.
4. **Write Testable Acceptance Criteria:** `Given / When / Then` (happy path + error + empty + permission cases).
5. **Define Success & Guardrail Metrics:** Primary outcome metric + anti-metric (e.g., speed must not tank accuracy or support volume).

## Output Format
```markdown
## 1. Problem & Target User
## 2. Goals & Success Metrics (+ Guardrail Metric)
## 3. Non-Goals (Out of Scope for v1)
## 4. User Flows & Acceptance Criteria (Given/When/Then)
## 5. Edge Cases, Risks & Rollout Plan
## 6. Open Questions (Owner & Needed By)
```

## Guardrails
- Never invent customer research quotes or fake market metrics — flag unknowns as `[VALIDATE]`.

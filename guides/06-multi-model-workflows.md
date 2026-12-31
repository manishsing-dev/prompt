---
title: Multi-Model Workflows & Agent Patterns
category: Workflows
order: 6
readTime: 4 min
summary: Proven production patterns for combining frontier planners, fast coders, ultra-cheap subagents, and independent reviewers.
updated: 2026-12-23
---

# Multi-Model Workflows & Agent Patterns

Senior engineering teams rarely use one model start-to-finish. Combining models with complementary strengths improves both **accuracy** and **unit economics**.

## Pattern 1: Architect → Builder → Reviewer
- **Architect (Tier 2/3 — e.g., Claude Opus 5.6 or GPT-6.3 Astra):** Writes a crisp Architecture Decision Record (ADR), file layout, edge-case checklist, and test plan.
- **Builder (Tier 1/Open — e.g., Claude Sonnet 5.6, GPT-6.2 Sol, Kimi K3.1 Pro):** Implements the scoped spec cleanly and runs tests until green.
- **Reviewer (Different family!):** Runs [`deep-code-review`](../skills/deep-code-review/SKILL.md) on the git diff. Cross-family review catches blind spots shared by a single model's training distribution.

## Pattern 2: Router → Specialist Fleet
- **Router (Tier 0 — `GPT-6 Luna`, `Claude Haiku 5.5`, or `Muse Ember 1.1`):** Classifies incoming tickets/queries with strict JSON (`intent`, `complexity`, `needs_tools`).
- **Simple slice (~70%):** Handled cheaply by Tier 0 or `DeepSeek-V4.1-Flash`.
- **Hard slice (~30%):** Routed to Tier 1/2/3 only when confidence is low or stakes are high.

## Pattern 3: Orchestrator + Ultra-Cheap Subagent Fan-Out
- Give **100 independent slices** (e.g., scanning 100 files, summarizing 50 customer transcripts, auditing endpoints) to parallel **`Muse Ember 1.1` ($0.07/$0.35)** or **`Mistral 5 Flash`** workers returning compact JSON with exact evidence quotes.
- Feed *only* the aggregated evidence into **Claude Opus 5.6 / Gemini 4 Carbon** for final synthesis.

## Pattern 4: Spec-Driven Development (SDD)
Never jump straight from a vague idea into 2,000 lines of code:
1. Write a 1-page spec (goal, non-goals, data schema, acceptance tests).
2. Review/resolve ambiguities with the user first.
3. Implement in small verifiable increments — running unit/lint/browser checks after each milestone.
4. Keep the spec updated if scope shifts.

## Pattern 5: Adversarial Self-Critique ("Red Team Pass")
Generate a draft or security design, then hand it to a **fresh context** (no prior conversation!) with instructions to *break it*: find missed edge cases, flawed assumptions, injection vectors, or weak reasoning.

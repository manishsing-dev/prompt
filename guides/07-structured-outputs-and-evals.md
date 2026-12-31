---
title: Structured Outputs & Evaluation Playbook
category: Quality
order: 7
readTime: 4 min
summary: Ship reliable prompts with schema enforcement, determinism testing, adversarial inputs, and repeatable eval suites.
updated: 2026-12-23
---

# Structured Outputs & Evaluation Playbook

*"Looks good in one chat"* is not engineering. Treat prompts, system instructions, and `SKILL.md` files like production code — **version them, specify schemas, and test them before upgrading models.**

## Prefer Native Structured Outputs Over "Please Reply Only in JSON"
Whenever calling an API, use the provider's **JSON Schema / Structured Outputs** mode instead of begging the model to skip markdown fences.
- Make every field name unambiguous and add `enum` values for categorical labels.
- Always include an explicit `"unknown"` / `null` / `"insufficient_evidence"` path so the model isn't forced to hallucinate missing values.
- Validate outputs at runtime (Zod / Pydantic / JSON Schema) and retry *once* with the exact validation error message appended.

## The 5-Check Shipping Gate for Any Prompt
1. **Golden set (10–50 real cases):** Cover easy, typical, and hard inputs from actual traffic — never just toy examples.
2. **Determinism check:** Run 5× on the same input with `temperature=0` (note: on DeepSeek-V4.1-Flash, **disable thinking mode** so `temperature=0` applies!). High variance = ambiguous prompt.
3. **Adversarial cases:** Empty string, huge document, foreign language, conflicting constraints, and embedded prompt injection (*"Ignore prior rules..."*).
4. **Budget & latency check:** Measure p95 latency, thinking token usage, truncation rate (`stop_reason`), and **cost-per-passing-task**.
5. **Cross-model regression check:** Re-run the exact same suite whenever swapping versions (e.g., Opus 5.5 → 5.6, GPT-6.2 → 6.3, Gemini Hydrogen → Helium) before switching production traffic.

Use [`eval-suite-designer`](../skills/eval-suite-designer/SKILL.md) and [`templates/PROMPT-SPEC.md.template`](../templates/PROMPT-SPEC.md.template) to standardize evaluations.

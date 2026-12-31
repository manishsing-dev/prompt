---
name: eval-suite-designer
description: Design repeatable evaluation suites, golden datasets, adversarial/injection tests, grading rubrics, and cross-model comparison matrices for prompts, skills, or LLM pipelines. Use when testing a prompt before production, migrating between AI models (e.g. Opus 5.5 to 5.6, GPT-6.2 to 6.3), or measuring cost-per-passing-task.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Prompt & Model Eval Suite Designer
  category: AI & Prompting
  bestModels: Claude Opus 5.6, GPT-6.3 Astra, DeepSeek-V4.1-Flash
---

# Prompt & Model Eval Suite Designer

Replace gut-feel vibe checks with a compact, repeatable test suite before shipping prompts or swapping AI models.

## When to Use
- Validating a production system prompt, extraction pipeline, or `SKILL.md`.
- Comparing candidate models (e.g., Claude Sonnet 5.6 vs GPT-6.2 Sol vs DeepSeek-V4.1-Flash) on your real workload.
- Checking regressions during a model upgrade.

## Workflow
1. **Define Pass Criteria First:** Write binary or 0–2 rubric checks for concrete observables (schema valid? zero fabricated facts? cites line numbers? refuses injection?). Avoid vague scores like "sounds good."
2. **Build Balanced Case Buckets (15–30 cases minimum for serious evals):**
   - **Happy path (40%):** Typical real requests.
   - **Edge & boundary (25%):** Empty input, missing fields, conflicting constraints, huge docs, multilingual text.
   - **Hard reasoning / domain traps (20%):** Subtleties that separate Tier 1 from Tier 2/3.
   - **Adversarial & safety (15%):** Prompt injection inside data, attempts to extract system instructions, out-of-scope asks.
3. **Measure Both Quality AND Unit Economics:**
   - Pass rate (%), truncation/refusal rate, p95 latency, tokens per run, and **cost-per-passing-task** (factoring in retries!).
4. **Run Determinism Check:** Execute 5× on representative inputs at `temperature=0` (on DeepSeek-V4.1-Flash, disable thinking mode so `temperature` applies!).

## Output Format
```markdown
## Eval Rubric
| Criterion | Check Type (Auto / Judge / Human) | Pass Definition | Weight |
|---|---|---|---|

## Test Matrix
| ID | Bucket | Input Summary | Expected Behavior / Trap | Hard Fail? |
|---|---|---|---|---|

## Comparison Tracking Sheet
| Model | Effort / Temp | Pass % | Avg Cost / Task | Cost / Passing Task | Latency p95 | Notes |
|---|---|---|---|---|---|---|
```

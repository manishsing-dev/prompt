---
name: prompt-architect
description: Design, refactor, and adapt production-grade prompts for modern AI models (Claude 5.6, GPT-6.3 Astra, Gemini 4, Grok 4.7, DeepSeek-V4.1, Kimi K3.1). Use when writing a new prompt from scratch, fixing vague/failing prompts, removing legacy prompt bloat, or porting a prompt across model families.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Prompt Architect & Model Adapter
  category: AI & Prompting
  bestModels: Claude Opus 5.6, GPT-6.3 Astra, Gemini 4 Neon
---

# Prompt Architect & Model Adapter

Turn a rough task or underperforming legacy prompt into a crisp, minimal, high-compliance prompt tuned to the target model family.

## When to Use
- Authoring a reusable prompt or system instruction for production or team use.
- Migrating a 2024 mega-prompt to 2026 thinking/agentic models.
- Debugging inconsistent, overly verbose, hedged, or hallucinated outputs.

## When NOT to Use
- One-off casual questions that just need a direct 1-sentence request.

## Workflow
1. **Diagnose First (3 bullets max):**
   - Core task class (extraction, classification, synthesis, coding, generation, agent loop).
   - Target model(s) and mode (thinking vs non-thinking, chat vs API).
   - Observed failure modes to design against.
2. **Apply the 5-Block Minimal Structure:**
   - **Goal & Action Verb** (what to produce, not fluff).
   - **Context & Grounding** (clearly delimited with `###`, `"""`, or XML for untrusted data).
   - **Output Contract** (schema, headings, word limit, completeness bar).
   - **Real Boundaries** (only invariants that actually matter).
   - **Verification Bar** (how to prove accuracy or signal missing info).
3. **Apply Model-Specific Adaptations:**
   - **Claude 5.6:** Explicit completeness/detail rules if Opus 5.6 writes too tersely; set `max_tokens` high for coding; avoid requesting raw hidden chain-of-thought.
   - **GPT-6.3 Astra:** Strip unnecessary formatting/style micromanagement; specify verification + independent judgment + audience separation.
   - **Gemini 4:** Split `system_instruction` vs user turn; add numbered report outline for long outputs; use 2–3 few-shot examples for strict formats.
   - **Grok 4.7:** Crisp short bullets, plain-English rules (not symbolic logic), sample phrases.
   - **DeepSeek-V4.1 / Thinking Models:** Unambiguous goal + schema; no scripted scratchpad CoT; note thinking-mode temperature caveat.
4. **Add Quick Evaluation Checks:** Suggest 3 test cases (happy path, edge/missing data, adversarial input).

## Output Format
```markdown
## Diagnosis
- **Task:** ...
- **Target Model:** ...
- **Failure Modes Addressed:** ...

## Ready-to-Use Prompt
[Clean copy-pasteable prompt — clearly label System vs User if API]

## Why It Works & Recommended Settings
- [Brief mapping of key choices + effort/temperature/caching settings]

## 3-Case Smoke Test
1. Happy path: ...
2. Missing/ambiguous data: ...
3. Adversarial / injection input: ...
```

## Anti-Patterns to Strip
- "Take a deep breath / think step by step" boilerplate on reasoning models.
- Overly theatrical personas ("10x genius billionaire…").
- Contradictory instructions ("be ultra-concise AND cover every exhaustive nuance").
- Prompts that forbid saying "I don't know" (causes fabrication).

## Companion Files
- Model-family porting cheat sheet: [`references/adapter-deltas.md`](./references/adapter-deltas.md)
- Runnable test fixtures: [`evals/evals.json`](./evals/evals.json)

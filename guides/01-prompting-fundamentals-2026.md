---
title: Prompting Fundamentals (2026 Edition)
category: Foundations
order: 1
readTime: 5 min
summary: How prompting evolved past legacy tricks — the 5-block prompt anatomy that works reliably across Claude 5.6, GPT-6.3, Gemini 4, Grok 4.7, and open-weight models.
updated: 2026-12-23
---

# Prompting Fundamentals (2026 Edition)

Modern frontier models (Claude 5.6, GPT-6.3 Astra, Gemini 4, Grok 4.7, DeepSeek-V4.1, Kimi K3.1 Pro) are drastically better at inferring intent and performing internal reasoning than 2023–2024 models. **Over-engineered prompts packed with outdated rituals now hurt output more than they help.**

## What Changed From 2024 to 2026

| Legacy Habit (2023–2024) | Modern Practice (2026) | Why |
|---|---|---|
| "Take a deep breath and think step by step" | Tune the API's **effort / thinking** knob | Thinking models reason natively; manual CoT incantations waste output tokens or trigger extraction refusals |
| Giant 4-paragraph "You are a 10x billionaire ninja genius" personas | Concise domain framing (*"Review as a staff backend engineer prioritizing security and reliability"*) | Heavy role theater adds noise without raising accuracy |
| Wrapping every sentence in custom `<xml>` tags | Clean Markdown headings + reserve delimiters (`###`, `"""`, or XML) for **data/untrusted input** | Frontier models parse clear prose natively; delimiters matter most to separate *instructions* from *data* |
| Copying one mega-prompt to every model | **Start minimal → add rules only for observed failures** | OpenAI's GPT-6.3 guide and Anthropic's Opus 5.6 guide both warn against unverified boilerplate |
| Hoping the model stops and asks or guesses cleanly | **Define verification & stopping criteria explicitly** | Autonomous agents perform dramatically better when told *what done looks like* |

## The 5-Block Universal Prompt Anatomy

For any non-trivial task, include only the blocks the task actually needs:

1. **Goal & Action Verb** — Start with what you want produced (`Build`, `Audit`, `Compare`, `Extract`, `Draft`). One or two crystal-clear sentences.
2. **Context & Grounding** — Real inputs, constraints, target audience, existing stack, or attached files. Separate internal background from audience-facing facts.
3. **Deliverable & Structure** — Exact format (Markdown table, JSON schema, unified diff, word limit), plus completeness expectations.
4. **Boundaries & Trade-offs** — Only real invariants (no fabricated citations, preserve backwards compatibility, don't edit unrelated files).
5. **Verification Bar** — How to prove correctness (run tests, cite exact line numbers, verify calculations step by step, mark missing evidence as `UNKNOWN`).

## Model-Specific Formatting Cheat Sheet

- **Claude 5.6 / Fable 5.2:** Direct prose + clear completeness bar (Opus 5.6 leans concise unless asked for full record). Use XML tags only when separating multiple pasted documents.
- **GPT-6.3 Astra / GPT-6.2 Sol:** Minimal, outcome-driven instructions; use `###` or `"""` for context blocks; explicitly request independent judgment if you want pushback instead of agreement.
- **Gemini 4 Carbon / Neon / Helium:** Put persistent rules in `system_instruction`; supply an explicit numbered outline for long reports; add 2–3 few-shot examples for strict formats.
- **Grok 4.7:** Crisp short bullets, plain-English rules (not symbolic logic), concrete example phrases.
- **DeepSeek-V4.1 / Kimi K3.1 / Qwen4 Thinking:** Clean self-contained goal + exact schema; let internal reasoning run without scripting scratchpad thoughts.

## Iteration Loop That Actually Works
1. Run the **simplest version** first on 3 real inputs.
2. Inspect *actual* failures (too verbose? wrong edge case? missed constraint? invented fact?).
3. Add **one targeted rule** per observed failure — remove any rule that doesn't measurably improve results.
4. Promote repeated multi-step instructions into a reusable [`SKILL.md`](./05-writing-agent-skills.md).

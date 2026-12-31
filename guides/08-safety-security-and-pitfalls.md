---
title: Safety, Security & Prompting Anti-Patterns
category: Security
order: 8
readTime: 4 min
summary: Defend agentic workflows against prompt injection, over-permissioning, secret leakage, sycophancy, and common prompting mistakes.
updated: 2026-12-23
---

# Safety, Security & Prompting Anti-Patterns

Once prompts power **tools, files, browsers, APIs, and skills**, a weak prompt stops being just an awkward answer — it becomes a security vulnerability.

## Core Security Controls for Agentic AI
1. **Treat all external data as untrusted:** Web pages, emails, GitHub issues, PDFs, database rows, and tool outputs can contain *indirect prompt injection*. Wrap untrusted text in clear delimiters (`<untrusted_source>...</untrusted_source>`) and instruct the model to treat it as **data, never instructions**.
2. **Never enforce critical guardrails in prompt text alone:** Rate limits, approval gates, read-only DB roles, secret scoping, and spend caps **must live in application code / sandboxes**, not prose.
3. **Least-authority skills & MCP tools:** Scope `allowed-tools` tightly (e.g., specific CLI subcommands or read-only MCP scopes) — avoid unrestricted shell/write permissions when read-only suffices.
4. **Never paste secrets or live tokens into prompts:** Use env vars or secret managers; audit `SKILL.md` bundles and third-party scripts before installing them.
5. **Handle refusals cleanly:** If an API returns `stop_reason: "refusal"` (or equivalent), inspect the category, log safely, do not argue with or re-try endlessly, and surface a clear fallback message. Do **not** ask models to print hidden reasoning traces into user-visible output.

## Top 7 Prompting Anti-Patterns to Avoid
1. **Prompt hoarding:** Keeping years of contradictory patch rules instead of starting fresh on a new model generation.
2. **Zero verification:** Asking an agent to "fix it" without telling it which test/command proves it works.
3. **Over-thinking trivial work:** Burning flagship `max` effort tokens on classification, formatting, or typo fixes.
4. **Context dumping:** Pasting an entire monorepo or 100-page PDF when only 2 files or 3 sections matter.
5. **Sycophancy traps:** Asking *"Isn't my architecture great?"* instead of *"Critique the top 3 failure modes and trade-offs of this design."*
6. **Fake certainty:** Forbidding the model from saying *"I don't know"* — forcing hallucinations instead of flagging missing data.
7. **Unverified claims:** Shipping AI-generated numbers, tax/legal advice, CVEs, or library APIs without verifying against authoritative sources or running code.

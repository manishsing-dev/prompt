---
name: skill-author
description: Create, refactor, and validate reusable Agent Skills following the agentskills.io open standard (SKILL.md frontmatter, progressive disclosure, sharp trigger descriptions, optional scripts/references). Use when turning a repeated workflow, prompt, or team SOP into a portable SKILL.md package.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Agent Skill Author & Validator
  category: AI & Prompting
  bestModels: Claude Opus 5.6, GPT-6.3 Astra, Gemini 4 Neon
---

# Agent Skill Author & Validator

Turn repeated prompts and team procedures into clean, portable, spec-compliant `skills/<skill-name>/SKILL.md` folders that load reliably across 40+ AI tools.

## When to Use
- Converting a successful prompt or multi-step workflow into a reusable skill.
- Auditing or tightening an existing `SKILL.md` whose trigger rate is too broad or too narrow.

## Spec Rules (`agentskills.io`)
1. **Directory & `name`:** 1–64 chars, lowercase letters/numbers/single hyphens only (`^[a-z0-9]+(-[a-z0-9]+)*$`). **`name` must match the parent directory exactly.**
2. **`description`:** 1–1,024 chars, non-empty. Must state **what it does** AND **when to activate** (concrete trigger phrases). This is the discovery surface loaded at startup (~100 tokens).
3. **Optional fields:** `license`, `compatibility` (≤500 chars), `metadata` (custom map), `allowed-tools` (tightly scoped only — never unrestricted).
4. **Length budget:** Keep `SKILL.md` body **under 500 lines** (~5,000 tokens). Push heavy docs/tables into `references/` (1 level deep) and deterministic helpers into `scripts/`.

## Authoring Checklist
- [ ] Single clear responsibility (split sprawling mega-skills).
- [ ] Clear **When to Use** and **When NOT to Use** sections.
- [ ] Numbered **Workflow** with explicit verification step.
- [ ] Concrete **Output Format** block.
- [ ] Zero hardcoded secrets, zero absolute machine paths, zero unverified external URLs.
- [ ] Run repository validator if available (`node scripts/build-catalog.mjs --check`).

## Output Format
Provide the exact folder path, complete `SKILL.md` ready to save, any optional `references/` / `scripts/` files recommended, and 2 positive + 2 negative trigger test prompts to verify activation accuracy.

## Companion Files
- Standalone validator (`node scripts/validate-skill.mjs <skill-dir>`): [`scripts/validate-skill.mjs`](./scripts/validate-skill.mjs)
- Runnable test fixtures: [`evals/evals.json`](./evals/evals.json)

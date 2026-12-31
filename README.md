# PromptForge — Complete AI Model Wiki, Prompt Dictionary & All-Sector Agent Skills

**PromptForge** is a zero-build, all-in-one knowledge base and interactive GitHub Pages app designed to help you **master every modern AI model, every prompting technique, and every sector's reusable `SKILL.md` agent skills**.

## What's Inside

| Resource | Count | Where |
|---|---|---|
| **AI Models Tracked** (Dec 23, 2026 snapshot) | **25** models · 10 labs | [`data/models.json`](./data/models.json) · [`models/`](./models/README.md) |
| **Usage Handbook Guides** | **11** chapters | [`guides/README.md`](./guides/README.md) |
| **AI & Prompting Dictionary** | **85** searchable terms | [`data/glossary.json`](./data/glossary.json) · `#/dictionary` |
| **Universal Agent Skills (`agentskills.io`)** | **36** `SKILL.md` packages (all sectors!) | [`skills/README.md`](./skills/README.md) |
| **Interactive Model-Adaptive Prompts** | **50** templates · 15 categories | [`assets/prompts-data.js`](./assets/prompts-data.js) · `#/prompts` |
| **Starter Templates** | **3** (`SKILL.md`, `AGENTS.md`, `PROMPT-SPEC.md`) | [`templates/`](./templates/) |

## Quick Start

- **Web App:** Open [`index.html`](./index.html) locally or deploy directly to GitHub Pages (`.github/workflows/static.yml` validates everything before deploying!).
- **Global Search:** Press `Cmd/Ctrl + K` or `/` anywhere in the app to jump across Models, Guides, **Dictionary Terms**, Agent Skills, and Prompts.
- **Model Compare:** Check 2–3 models inside **Models (`#/models`)** to compare specs, benchmarks, and monthly cost side by side.
- **Install Any Skill:**
  ```bash
  cp -r skills/deep-code-review ~/.claude/skills/     # Claude Code
  cp -r skills/deep-code-review .agents/skills/       # OpenAI Codex CLI
  ```
- **Validate & Rebuild Bundle:**
  ```bash
  node scripts/build-catalog.mjs
  node scripts/build-catalog.mjs --check
  ```

> **Snapshot Notice:** Model specs, benchmarks, and API rates reflect publicly documented snapshots as of **December 23, 2026**. Verify current vendor docs before locking production budgets. Finance, tax, legal, and health skills are educational workflows and do not replace licensed professionals.

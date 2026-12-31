# AGENTS.md — PromptForge Repository Rules

## What This Repo Is
A zero-build AI Model Wiki, `agentskills.io`-compliant `SKILL.md` library, and interactive GitHub Pages Prompt Vault (`index.html`).

## Source of Truth
- **Model specs & adapter rules:** `data/models.json`
- **AI & Prompting Dictionary:** `data/glossary.json`
- **Model Wiki pages:** `models/*.md`
- **Usage Guides:** `guides/*.md`
- **Agent Skills:** `skills/<kebab-name>/SKILL.md`
- **Interactive Prompt Templates:** `assets/prompts-data.js`
- **Generated Web Bundle:** `data/bundle.js` *(auto-generated — never edit by hand)*

## Commands
- Rebuild & validate bundle: `node scripts/build-catalog.mjs`
- CI / pre-commit check: `node scripts/build-catalog.mjs --check`

## Rules When Editing
- Keep the site **zero-build** (plain HTML, CSS, ES modules/scripts) so `.github/workflows/static.yml` deploys directly.
- Every `skills/<name>/SKILL.md` must satisfy `agentskills.io` rules: lowercase kebab-case `name` matching folder name (1–64 chars), clear `description` (1–1,024 chars), under 500 lines.
- Never invent model benchmarks, prices, API IDs, or release dates. Label unknown values as `Not stated` or `Pending`.
- Never use raw `innerHTML` with unsanitized user input in `assets/app.js`.
- Run `node scripts/build-catalog.mjs` after changing `data/models.json`, `models/*.md`, `guides/*.md`, `skills/*/SKILL.md`, or `templates/*`.

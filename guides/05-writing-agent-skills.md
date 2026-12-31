---
title: Writing Reusable Agent Skills (SKILL.md Standard)
category: Skills
order: 5
readTime: 5 min
summary: Author portable, version-controlled Agent Skills following the agentskills.io open standard — one SKILL.md works across Claude Code, Codex CLI, Gemini CLI, Cursor, VS Code, and Antigravity.
updated: 2026-12-23
---

# Writing Reusable Agent Skills (`SKILL.md` Standard)

Copying slightly different prompts into every chat tool causes drift. **Agent Skills** (`agentskills.io`, donated to the Linux Foundation's Agentic AI Foundation in October 2026) solve this with one portable folder standard supported across **Claude Code, ChatGPT & Codex, Gemini CLI, Cursor, VS Code, GitHub Copilot, Mistral Vibe, OpenCode, Antigravity**, and 40+ other agent clients.

## Folder Anatomy
```text
my-skill/
├── SKILL.md        # Required: YAML frontmatter + Markdown playbook
├── scripts/        # Optional: deterministic helper scripts
├── references/     # Optional: heavy docs loaded on demand (1 level deep)
└── assets/         # Optional: templates, schemas, starter files
```

## Progressive Disclosure (Why Skills Stay Fast & Cheap)
1. **Discovery (~100 tokens):** At startup, the agent reads *only* `name` and `description`.
2. **Activation (<5,000 tokens):** Only when the current task matches `description` does the agent load the full `SKILL.md` body.
3. **Execution (as needed):** The agent reads files inside `references/` or runs `scripts/` only when that step calls for it.

Compare this with `AGENTS.md` / `CLAUDE.md`, which loads into context on **every single turn** — keep those short and push task-specific workflows into `SKILL.md`!

## Frontmatter Specification (`agentskills.io`)
| Field | Required? | Rules |
|---|---|---|
| `name` | **Yes** | 1–64 chars, lowercase kebab-case (`[a-z0-9-]`), no leading/trailing/`--`, **must match parent folder name** |
| `description` | **Yes** | 1–1,024 chars. **Most important field!** State *what* it does AND *when to trigger it* |
| `license` | No | e.g., `MIT` or `Apache-2.0` |
| `compatibility` | No | ≤500 chars if special environment/tools are needed |
| `metadata` | No | Custom key/value pairs (e.g., `category`, `bestModels`, `title`) |
| `allowed-tools` | No | Experimental: scoped list of pre-approved tools (never leave unrestricted) |

## Body Best Practices
- Keep `SKILL.md` **under 500 lines** (~5,000 tokens). Move deep reference tables or edge-case manuals into `references/`.
- Include **When to Use** and **When NOT to Use** so the agent doesn't misfire.
- Provide a concrete **Workflow** (numbered steps), **Output Format**, and **Quality Bar / Verification**.
- Prefer **gerund/verb-clear folder names** (`deep-code-review`, `root-cause-debugger`, `eval-suite-designer`).
- Validate every skill locally before committing using `node scripts/build-catalog.mjs --check` in this repository!

## Skills vs Hooks vs Subagents vs MCP
| Primitive | What It Gives the Agent | Best For |
|---|---|---|
| **Skill (`SKILL.md`)** | Repeatable expertise & playbook | "How we do a security review or write an ADR" |
| **AGENTS.md / CLAUDE.md** | Always-on repo rules | Build commands, code style, hard boundaries |
| **Hook** | Deterministic lifecycle action | Auto-format on save, block committing secrets |
| **Subagent** | Isolated context window | Heavy research, parallel tasks, fresh review pass |
| **MCP Server** | Live tools & external data | Databases, GitHub, Drive, browser, issue trackers |

Start from [`templates/SKILL.md.template`](../templates/SKILL.md.template) or use our [`skill-author`](../skills/skill-author/SKILL.md) skill!

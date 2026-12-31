---
providerId: anthropic
title: Anthropic Claude (Fable 5.2, Opus 5.6, Sonnet 5.6, Haiku 5.5)
summary: Official prompting patterns, effort tuning, 1-hour caching, compaction limits, and refusal handling for the Claude 5.x lineup.
updated: 2026-12-23
---

# Anthropic Claude — Usage & Prompting Guide

**Official docs:** [Models Overview](https://platform.claude.com/docs/en/models/overview) · [Prompting Opus 5.6](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6) · [Prompting Best Practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)

## Current Lineup (All 1M Context · 128K Max Output)

| Model | Released | API Price (In / Out per 1M) | Role & Sweet Spot |
|---|---|---|---|
| **Claude Fable 5.2** | Nov 9, 2026 | $8 / $40 | Demanding reasoning and long-horizon agentic work (AA Index: 62, TB 4.1: 66.16%). *Mythos 5.2 is the same underlying model with fewer bio/cyber limits for vetted orgs.* |
| **Claude Opus 5.6** | Dec 21, 2026 | $4 / $20 | **Recommended default flagship.** Ranks #1 on AA Intelligence Index v5.1 (65) and #2 on Terminal-Bench 4.1 (67.17%) at half the cost of Fable 5.2. |
| **Claude Sonnet 5.6** | Dec 21, 2026 | $2 / $10 | Best speed-to-intelligence ratio (AA Index: 59, TB 4.1: 62.63%). Great default for high-throughput dev & writing. |
| **Claude Haiku 5.5** | Oct 7, 2026 | From $0.10 / $0.50 | High-volume, latency-sensitive classification, extraction, and routing. |

## How to Get the Best Results on Claude 5.6

### 1. Calibrate `effort` and `max_tokens`
- **`output_config.effort` is the primary thinking dial.** Start at `medium` (default on Opus 5.6), and benchmark `low` through `max`/`xhigh` on *your* tasks — levels don't map 1:1 from Opus 5.5.
- **For agentic coding, set `max_tokens: 128000` and stream.** Thinking tokens count toward `max_tokens` even when hidden, so small caps silently truncate turns.
- **Never edit your system prompt mid-conversation.** Changing it after turn 1 can break prefix checks and return HTTP 400; append new guidance as a user message instead.

### 2. Be Explicit — Drop Legacy Prompt Hacks
Modern Claude models respond better to plain, direct instructions than heavy role-play theater or unnecessary XML wrappers. Lead with action verbs (`Analyze`, `Build`, `Compare`, `Refactor`) and specify exact deliverables, polish bar, and boundaries.
- **Reserve XML tags** for cleanly delimiting *untrusted inputs, pasted documents, or multi-file context* — not wrapping every simple instruction.

### 3. Official Opus 5.6 Steering Recipes
Add only the specific snippet that solves a behavior you *actually observe*:

- **Prevent over-reading during research** (not recommended for coding; cuts doc/research cost ~10–33%):
  > Keep each tool output small. Use narrow search terms and print only the few lines or the one section you need. Widen only if the first look misses. The reader sees only your final answer, not your research, so anything you found and left out is lost to them.

- **Get a plan before tool calls in coding agents**:
  > Before you start, tell the user in a sentence or two what you plan to do. While you work, give the user a short update alongside your next tool call whenever you start a major new part of the work, change your plan, or launch something slow.

- **Request full detail in legal/research docs** (Opus 5.6 writes more concisely than 5.5; increases output cost ~15–25%):
  > Do not set yourself a word, page or item target. Keep each point tight, but never shorten the work by leaving points out: the reader uses it as the full record and will not re-read the sources, so anything omitted is lost to them. Keep any summary short and let the body run as long as the material needs.

- **Prevent calculation slips at low/medium effort**:
  > Before you give a number, work the calculation out step by step, in your thinking or with a tool, even when the user asks for the number only.

- **Polish visual output** (webpages, diagrams, SVG/3D scenes):
  Simply adding *"Make visuals look better."* significantly raises visual polish (expect ~15–40% more output tokens).

- **Hard word/character limits**:
  Instruct the model to aim for ~70% of the cap (or just under when editing user forms), because replies tend to overshoot slightly.

### 4. Caching, Compaction & Long Commands
- Use **1-hour prompt caching** (instead of default 5-minute TTL) if tool calls or test suites run longer than 5 minutes — cuts cost ~20–25% on long command loops.
- When compacting long sessions, set compaction `max_tokens` to **at least 16,000** (and **64,000+ streamed** at `xhigh`/`max` effort) to avoid empty/cut-off summaries.

### 5. Safeguard Refusals (`stop_reason: "refusal"`)
- Check `stop_details.category` (`bio`, `cyber`, `cryptanalysis`, `frontier_llm`, `reasoning_extraction`).
- **Never prompt the model to dump its raw hidden reasoning into the final response** — keep reasoning in thinking blocks to avoid `reasoning_extraction` refusals.
- Enforce hard business/safety approvals in application code, never via prompt text alone.

## Common Pitfalls
- Copying 2024 mega-prompts filled with redundant "You are a world-class genius… take a deep breath… think step by step" boilerplate.
- Leaving `max_tokens` at 4,096 for agentic coding or compaction.
- Asking for "terse grammar-free notes" — Opus 5.6 reads and writes far more naturally without brevity-mangling rules.

## Best Skills to Pair With Claude
- [`prompt-architect`](../skills/prompt-architect/SKILL.md)
- [`deep-code-review`](../skills/deep-code-review/SKILL.md)
- [`research-synthesizer`](../skills/research-synthesizer/SKILL.md)
- [`technical-writer-editor`](../skills/technical-writer-editor/SKILL.md)

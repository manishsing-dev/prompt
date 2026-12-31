---
name: context-compactor
description: Compress long chat histories, debugging sessions, repository audits, or multi-document threads into lossless, structured handoff briefs that preserve decisions, exact file paths, constraints, and next steps while cutting token bloat. Use when approaching context limits, switching models, or handing off work between agents.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Context Compactor & Handoff Brief
  category: AI & Prompting
  bestModels: Claude Sonnet 5.6, Gemini Helium, Muse Ember 1.1
---

# Context Compactor & Handoff Brief

Shrink sprawling context windows into crisp, lossless state documents so the next session or model continues seamlessly without repeating dead ends.

## When to Use
- Before hitting context limits or price cliffs (e.g., Grok 4.7's 200K prompt threshold).
- When handing off a task from an Architect model to a Builder or Reviewer model.
- Distilling huge build logs or research dumps into actionable state.

## What to Keep vs Drop
- **KEEP:** Exact goals & user constraints, concrete architectural decisions (+ *why*), exact file paths/line refs/commands, failing test outputs, open blockers, verified facts vs unverified assumptions.
- **DROP:** Pleasantries, repeated file listings, superseded drafts, raw stack traces once root cause is extracted, verbose tool dumps that already yielded a clear answer.

## Output Format (Lossless Handoff Brief)
```markdown
## Objective & Non-Negotiables
- ...

## Current Verified State
- Files created/modified: `path/to/file` — [1-line summary]
- Commands / tests run: `[cmd]` → PASS / FAIL

## Key Decisions & Rationale
- [Decision] — because [reason] (rejected [alt] because [why])

## Failed Attempts / Dead Ends (Do Not Repeat)
- ...

## Open Blockers & Unverified Assumptions
- ...

## Immediate Next Step
[Exact single action to execute first]
```

## API Tip
When configuring automated compaction on **Claude Opus 5.6**, allocate `max_tokens >= 16000` (and `64000+` streamed at `xhigh`/`max` effort) so long summaries never truncate silently.

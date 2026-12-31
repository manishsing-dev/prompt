---
name: spec-driven-feature-builder
description: Plan and build complete, production-ready software features from specification and ADR through file layout, schema, full implementation (zero placeholders), error handling, and verification tests. Use when building a new feature, service, API endpoint, or full-stack module end-to-end.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Spec-Driven Feature Builder
  category: Engineering & Security
  bestModels: GPT-6.3 Astra, Claude Opus 5.6, GPT-6.2 Sol
---

# Spec-Driven Feature Builder

Ship complete, tested features without placeholder code, scope creep, or unverified assumptions.

## When to Use
- Implementing a new user-facing feature, API endpoint, worker, or vertical slice.
- Turning requirements or a feature spec into working, maintainable code.

## Workflow
1. **Confirm Spec & Constraints:**
   - Read existing repo structure, conventions, dependencies, and test setup first.
   - Surface only blocking ambiguities; otherwise state concise assumptions and proceed.
   - Define **Non-Goals** explicitly to avoid gold-plating.
2. **Design Before Editing (Short ADR):**
   - Data model / schema changes & backwards-compatibility plan.
   - Exact files to add or modify (reuse existing helpers and patterns!).
   - Failure modes, auth/validation boundaries, and edge cases.
3. **Implement Completely (Zero Placeholders):**
   - Write working code end-to-end — no `TODO`, stubbed mocks, or "implement later" comments.
   - Validate inputs at boundaries, handle errors explicitly, avoid swallowing exceptions, keep secrets in env vars.
4. **Verify Thoroughly:**
   - Write targeted unit/integration tests covering happy path + key edge/error paths.
   - Run the narrowest relevant test, lint, typecheck, and build commands.
   - Inspect final diff for accidental unrelated changes.

## Output Format
```markdown
## Design Summary (ADR)
- **Approach & Trade-offs:** ...
- **Files Changed:** ...
- **Non-Goals:** ...

## Implementation Notes
- [Concise summary of key decisions]

## Verification Run
- `[command]` → [PASS / FAIL + summary]

## Known Limitations / Next Steps
- [Honest list of what is deferred or needs manual review]
```

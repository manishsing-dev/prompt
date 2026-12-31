---
name: root-cause-debugger
description: Diagnose software bugs, stack traces, flaky tests, and production regressions systematically using hypothesis testing, minimal reproduction, root-cause fixes, and recurrence prevention. Use when debugging errors, crashes, unexpected behavior, CI failures, or performance drops.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Root-Cause Debugger
  category: Engineering & Security
  bestModels: GPT-6.3 Astra, Claude Opus 5.6, Grok 4.7
---

# Root-Cause Debugger

Fix the underlying mechanical defect — never patch symptoms with silent catches, arbitrary sleeps, or guesswork edits.

## When to Use
- Investigating an error message, stack trace, test failure, crash, or wrong output.
- Fixing a bug that survived previous quick attempts.

## Workflow
1. **Reproduce & Gather Evidence:**
   - Read the *full* error/stack trace and exact code paths involved.
   - Reproduce with the smallest failing command/input before touching code.
2. **Form Ranked Hypotheses (2–4 max):**
   - Check recent changes, boundary values (`null`, empty, timezone, encoding, concurrency), config/env drift, and version mismatches.
   - Test the cheapest hypothesis first with targeted inspection or logging.
3. **Isolate the Root Cause:**
   - Explain *mechanically* why the failure happens (not just restating the error string).
   - Check if the same bug pattern exists in neighboring code paths.
4. **Apply Minimal Fix + Regression Test:**
   - Make the smallest clean fix addressing the root cause.
   - Add a test that **failed before** the fix and **passes after**.
   - Remove temporary debug logs before finishing.
5. **Prevent Recurrence:** Note the lint rule, type constraint, invariant check, or monitor that catches this class of bug automatically.

## Output Format
```markdown
## Root Cause
[Exact mechanical explanation + file/line]

## Fix Applied
- [Minimal change summary]

## Verification
- Repro before: [what failed]
- Check after: `[command]` → [PASS]

## Similar Patterns / Prevention
- [Related spots checked + guard added/recommended]
```

## Guardrails
- Never guess-and-patch blindly without explaining the causal chain.
- Never mask errors with empty `try/catch`, `|| true`, or weakened assertions.

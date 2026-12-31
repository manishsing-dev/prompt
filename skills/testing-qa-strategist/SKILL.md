---
name: testing-qa-strategist
description: Design balanced test strategies, unit/integration/E2E test suites, edge-case matrices, flaky test fixes, and pre-release QA checklists across web, API, mobile, and CLI apps. Use when writing tests, improving coverage meaningfully, diagnosing flakiness, or preparing a release QA plan.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Testing & QA Strategist
  category: Engineering & Security
  bestModels: GPT-6.3 Astra, Claude Sonnet 5.6, GPT-6.2 Sol
---

# Testing & QA Strategist

Focus test effort where regressions actually hurt — fast deterministic tests, real boundaries, zero vanity snapshots.

## When to Use
- Writing unit, integration, or Playwright/E2E tests for new or legacy code.
- Stabilizing flaky CI tests or building a release sign-off QA checklist.

## Workflow
1. **Pick the Right Pyramid Layer:**
   - **Unit:** Pure logic, edge-case math, validation, parsers, state reducers.
   - **Integration:** Real DB/API contracts, authz/tenant denial, migrations, queues.
   - **E2E (minimal critical paths):** Sign-in, checkout/core action, error recovery, mobile viewport.
2. **Enumerate Non-Obvious Edge Cases:** Empty/null, min/max, duplicate submits (idempotency), permission denied, timeout/offline, timezone/DST, Unicode/RTL, XSS input.
3. **Eliminate Flakiness:** Ban arbitrary `sleep()`; wait on deterministic events/states, isolate test data/ports, freeze clock when testing dates, reset state between runs.
4. **Verify Failure First:** Confirm a bug-regression test *fails* before the fix and *passes* after.

## Output Format
```markdown
## Risk-Based Test Plan
| Behavior / Risk | Layer | Test Case | Hard Invariant |
|---|---|---|---|

## Test Implementation
[Ready-to-run tests matching repo runner]

## Release QA Smoke Checklist
- [ ] Critical flow verified
- [ ] Error & empty states checked
- [ ] Mobile / narrow viewport verified
- [ ] Console / server error logs clean
```

## Guardrails
- Never weaken assertions, skip failing tests silently, or mock the exact unit under test.

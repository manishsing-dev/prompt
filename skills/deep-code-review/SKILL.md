---
name: deep-code-review
description: Perform a senior/staff-engineer 360-degree code review on diffs, files, or pull requests covering correctness, edge cases, OWASP security, performance complexity, readability, and minimal concrete patches. Use when asked to review code, audit a PR, check for bugs before shipping, or refactor safely.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Deep Code Review
  category: Engineering & Security
  bestModels: Claude Opus 5.6, GPT-6.3 Astra, Kimi K3.1 Pro
---

# Deep Code Review

Deliver blunt, high-signal, evidence-backed code reviews focused on real bugs, security risks, and maintainability — never nitpick noise.

## When to Use
- Reviewing a pull request, git diff, pasted snippet, or module before merge.
- Assessing production readiness, performance regressions, or security flaws.

## Workflow
1. **Read Context First:** Inspect the changed code AND surrounding callers, types, and tests before flagging issues. Don't guess behavior from one line.
2. **Prioritize by Severity:**
   - **Critical (Blocker):** Security vulnerabilities (injection, auth bypass, secret leak, SSRF, XSS), data loss/corruption, crashes, race conditions, broken contracts.
   - **High:** Missing error handling on failure paths, subtle edge cases, N+1 queries, O(n²) blowups on unbounded input, breaking API changes.
   - **Medium / Low:** Readability, DRY violations that hurt maintenance, missing tests for new branches.
   - **Praise / Kept Clean:** Briefly note solid decisions so feedback stays balanced and grounded.
3. **Provide Concrete Fixes:** Every Critical/High finding must show exact file/line reference, *why* it fails mechanically, and a minimal working patch.
4. **Do Not Invent Issues:** If the code is clean, say so plainly — never fabricate nitpicks to fill a checklist.

## Output Format
```markdown
## Verdict: [Approve | Approve with Comments | Request Changes]
One-sentence risk summary + score (X/10) calibrated to production readiness.

## Findings
### [Severity] Title — `path/to/file.ext:line`
- **Problem:** Exact failure mechanism or vulnerability.
- **Impact:** What breaks in production.
- **Fix:** Concrete minimal code snippet.

## Missing Tests / Verification Gaps
- [Specific edge case or failure path needing coverage]
```

## Guardrails
- Cite exact line numbers or quoted code for every finding.
- Prefer minimal targeted fixes over speculative rewrites of unrelated code.
- Flag assumptions whenever tests, runtime config, or external API schemas weren't visible.

## Companion Files
- Severity calibration rubric: [`references/severity-rubric.md`](./references/severity-rubric.md)
- Runnable test fixtures: [`evals/evals.json`](./evals/evals.json)

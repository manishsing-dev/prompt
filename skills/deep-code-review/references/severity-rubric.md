# Code Review Severity Rubric

Calibrate every finding strictly to real production impact so reviews stay high-signal:

| Severity | Definition | Action Required | Examples |
|---|---|---|---|
| **Critical** | Exploitable security flaw, data loss/corruption, crash, or auth/contract break | **Block merge** | SQLi/XSS/SSRF, missing authz, hardcoded secrets, race corrupting writes |
| **High** | Realistic bug or severe perf regression on non-trivial production inputs | **Fix before merge** | Unhandled rejection dropping state, N+1 query in loop, O(n²) on unbounded input, missing null guard |
| **Medium** | Maintainability trap, silent edge case, or missing test for new logic | **Fix or track follow-up** | Duplicated fragile state logic, misleading error text, zero test on new branch |
| **Low** | Minor readability or polish | **Optional** | Clearer variable name, dead comment cleanup |

## Non-Blockers (Do NOT Flag as Bugs)
- Personal style preferences already accepted by repo lint/formatter config.
- Speculative rewrites of unrelated untouched code.
- Hypothetical micro-optimizations outside hot paths without profiling evidence.

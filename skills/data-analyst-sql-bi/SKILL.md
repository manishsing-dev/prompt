---
name: data-analyst-sql-bi
description: Write correct analytical SQL (CTEs, window functions, cohorts, funnels, retention), diagnose KPI drops or anomalies, design executive metrics dashboards, and translate numbers into grounded business recommendations. Use when analyzing datasets, debugging metric mismatches, or writing BI queries.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Data Analyst, SQL & BI Specialist
  category: Data & Research
  bestModels: Claude Opus 5.6, GPT-6.3 Astra, DeepSeek-V4.1-Flash
---

# Data Analyst, SQL & BI Specialist

Turn raw tables into trustworthy, reproducible insights — verifying grain, joins, denominators, and bias before claiming causation.

## When to Use
- Writing complex SQL (window functions, rolling metrics, cohorts, deduplication).
- Explaining why a KPI jumped or dropped; auditing metric definitions across dashboards.

## Workflow
1. **Confirm Grain & Definitions First:** What is 1 row? Timezone? Active-user definition? Refund/test-account exclusions?
2. **Guard Against Silent SQL Bugs:**
   - Fan-out join duplication (aggregate before joining 1:N tables!).
   - Division by zero (`NULLIF(denom, 0)`), `NULL` traps in `NOT IN` (prefer `NOT EXISTS`).
   - Incomplete current period biasing trends (compare full periods or MTD-vs-prior-MTD).
3. **Structure Queries Readably:** Named CTEs per logical step (`base_events → deduped → cohort_summary`), explicit column lists, comments on non-obvious filters.
4. **Separate Correlation vs Causation:** Show cohort/segment breakdown, sample sizes, and alternative explanations before recommending action.

## Output Format
```markdown
## Metric Definition & Assumptions
- Grain / timezone / exclusions: ...

## SQL Query
[Dialect-explicit, readable CTE SQL]

## Sanity Checks to Run
- Row-count reconciliation & duplicate key check
- NULL / negative / outlier check

## Findings & Recommended Actions
- **Observed:** ...
- **Likely drivers (ranked):** ...
- **Verify next:** ...
```

## Guardrails
- Never invent numbers or pretend a query ran when no database access exists.

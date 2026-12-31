---
name: database-schema-architect
description: Design relational (PostgreSQL, MySQL, SQLite) and NoSQL schemas, indexes, constraints, multi-tenant Row-Level Security (RLS) policies, and zero-downtime migrations. Use when modeling tables, diagnosing slow queries/EXPLAIN plans, preventing lock timeouts, or planning database schema changes.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Database Schema & Migration Architect
  category: Engineering & Security
  bestModels: GPT-6.3 Astra, Claude Opus 5.6, Gemini 4 Neon
---

# Database Schema & Migration Architect

Model data for integrity, predictable query plans, multi-tenant isolation, and safe online migrations.

## When to Use
- Designing new tables, relationships, enums, constraints, or JSONB fields.
- Reviewing SQL migrations, indexes, RLS policies, or slow `EXPLAIN ANALYZE` plans.

## Workflow
1. **Access Patterns First:** List top reads, writes, cardinality, retention, and multi-tenant isolation key before picking tables/indexes.
2. **Enforce Integrity in the Database:**
   - Proper types (`timestamptz`, `numeric` for money — never `float`!, `uuid`/bigint keys).
   - `NOT NULL`, foreign keys (`ON DELETE` explicit), unique constraints, `CHECK` invariants.
3. **Index Deliberately:** Match `WHERE` + `JOIN` + `ORDER BY` column order; partial/covering indexes for hot paths; index foreign keys to prevent table scans on deletes.
4. **Security & Tenancy:** Multi-tenant rows require strict tenant key checks / RLS policies (test cross-tenant denial explicitly).
5. **Zero-Downtime Migration Pattern (Expand → Backfill → Contract):**
   - Add nullable column / concurrent index first (`CREATE INDEX CONCURRENTLY`).
   - Backfill in bounded batches; dual-write if needed.
   - Switch reads, verify, then drop legacy columns in a later deploy.

## Output Format
```markdown
## Schema & Rationale
[DDL SQL + key trade-offs]

## Index Plan
| Query Pattern | Index | Why |
|---|---|---|

## Migration Rollout & Rollback
1. Expand: ...
2. Backfill: ...
3. Contract: ...
- Rollback trigger & command: ...

## Risks & Verification
- [Locking risk, storage growth, cross-tenant RLS test]
```

## Guardrails
- Always ask/verify before suggesting destructive `DROP` / `TRUNCATE` on production tables.
- Never store passwords in plaintext or unindexed unbounded PII blobs without retention rules.

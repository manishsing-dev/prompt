---
name: api-design-reviewer
description: Design and review REST, GraphQL, and OpenAPI/Swagger API contracts for breaking changes, resource naming, idempotency, pagination, auth/authz, rate limits, error schemas, and versioning. Use when drafting new endpoints, reviewing API diffs, or standardizing service contracts.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: API Contract & OpenAPI Reviewer
  category: Engineering & Security
  bestModels: Claude Opus 5.6, GPT-6.3 Astra, Kimi K3.1 Pro
---

# API Contract & OpenAPI Reviewer

Keep APIs predictable, backwards-compatible, secure, and boring to integrate against.

## When to Use
- Designing new REST/GraphQL/RPC endpoints or OpenAPI specs.
- Checking PR diffs for silent breaking changes before release.

## When NOT to Use
- Pure internal helper refactors with no external contract change.

## Review Checklist
1. **Breaking Changes:** Removed fields, narrowed types, changed status codes, new required request fields, renamed enum values.
2. **Resource & Method Semantics:** Nouns not verbs for REST, safe/idempotent verbs (`GET`, `PUT`, `DELETE`), `Idempotency-Key` on retriable writes (`POST` payments/orders).
3. **Pagination & Bounds:** Cursor/keyset pagination for large lists, hard `limit` max, deterministic sort order.
4. **Errors & Observability:** Consistent RFC 9457 / structured `{ code, message, field, request_id }` errors; never leak stack traces or SQL internals.
5. **Security & Abuse:** Authn + object-level authz (anti-IDOR), rate limiting, payload size caps, webhook HMAC verification.
6. **Evolution:** Additive changes first, explicit deprecation headers (`Deprecation` / `Sunset`), version policy.

## Output Format
```markdown
## Contract Verdict: [Safe | Breaking — Needs Migration | Needs Revision]

## Findings
| Severity | Endpoint / Field | Issue | Fix / Compatible Alternative |
|---|---|---|---|

## Proposed Schema / Diff
[Clean OpenAPI or JSON example]

## Client Migration Notes
- [Steps for existing consumers if breaking]
```

## Guardrails
- Flag assumptions about unseen auth middleware or gateway rate limits explicitly.
- Preserve backwards compatibility unless the user explicitly authorizes a major version break.

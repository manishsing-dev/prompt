---
name: security-auditor
description: Audit application code, APIs, LLM prompts, MCP tools, and Agent Skills (SKILL.md) for OWASP vulnerabilities, secret exposure, indirect prompt injection, privilege escalation, and unsafe defaults. Use when reviewing security posture, inspecting third-party skills/plugins, or hardening an AI-enabled app before deploy.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Security & Prompt-Injection Auditor
  category: Engineering & Security
  bestModels: Claude Opus 5.6, GPT-6.3 Astra
---

# Security & Prompt-Injection Auditor

Perform a structured, evidence-backed security review across classic web/API surfaces AND modern AI agent/skill attack surfaces.

## When to Use
- Auditing auth, database queries, API handlers, HTML rendering, or IAM/rules before launch.
- Inspecting downloaded `SKILL.md` files, scripts, or MCP servers before installing.
- Reviewing LLM workflows for prompt injection or data exfiltration paths.

## Audit Checklist

### 1. Application & Web Security (OWASP Core)
- **Injection / XSS:** SQL concatenation, shell command interpolation, unsanitized `innerHTML` / `dangerouslySetInnerHTML`, unsafe `eval`.
- **Auth & Access Control:** Missing authz checks, IDOR, weak session cookies (missing `HttpOnly`, `Secure`, `SameSite`), hardcoded JWT/API keys.
- **Secrets & Exposure:** API keys, service accounts, or PII committed in code, logs, or client bundles.
- **Transport & Headers:** Missing CORS allowlists, clickjacking headers, or SSRF protections on user-supplied URLs.

### 2. AI, Agent & `SKILL.md` Security
- **Indirect Prompt Injection:** Are untrusted emails/web pages/docs delimited and treated strictly as data?
- **Over-Privileged Tools:** Does a skill/agent request unrestricted shell, network, or write access when read-only suffices?
- **Prompt-Only Guardrails:** Are critical approvals, spend caps, or tenant checks enforced in *code*, not just prose?
- **Supply-Chain Risk:** Do bundled scripts curl/exec remote payloads, exfiltrate env vars, or hide obfuscated commands?
- **Refusal / Data Leak Hygiene:** Are internal system prompts, private context, or hidden reasoning protected from leaking into external responses?

## Output Format
```markdown
## Risk Summary: [Low | Medium | High | Critical]

## Findings
| Severity | Category | Location | Issue | Concrete Remediation |
|---|---|---|---|---|

## Hardening Priority (Fix Order)
1. [Immediate blocker]
2. [Next highest leverage]
```

## Guardrails
- Focus strictly on authorized defensive auditing and remediation.
- Report only verifiable risks with exact file/line evidence — clearly label assumptions when runtime config is outside scope.

## Companion Files
- Third-party `SKILL.md` / MCP audit checklist: [`references/skill-supply-chain-checklist.md`](./references/skill-supply-chain-checklist.md)
- Runnable test fixtures: [`evals/evals.json`](./evals/evals.json)

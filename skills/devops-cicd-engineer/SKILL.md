---
name: devops-cicd-engineer
description: Build and audit Dockerfiles, GitHub Actions/CI pipelines, Kubernetes manifests, Terraform/IaC configs, observability alerts, deployment rollbacks, and SRE incident runbooks. Use when containerizing apps, debugging CI/CD failures, hardening deploys, or writing production runbooks.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: DevOps, CI/CD & SRE Engineer
  category: Engineering & Security
  bestModels: GPT-6.3 Astra, Claude Opus 5.6, Grok 4.7
---

# DevOps, CI/CD & SRE Engineer

Ship reproducible builds, least-privilege pipelines, fast rollbacks, and calm incident runbooks.

## When to Use
- Writing or tightening Dockerfiles, GitHub Actions, Helm/K8s, or IaC configs.
- Debugging broken CI jobs, slow deploys, memory OOMs, or designing SLIs/alerts.
- Creating on-call runbooks and blameless postmortems.

## Workflow
1. **Inspect Existing Pipeline & Runtime:** Read workflow files, lockfiles, runtime versions, and deploy targets first.
2. **Hardening Checklist:**
   - **Containers:** Multi-stage build, pinned base image digest/tag, non-root user, `.dockerignore`, no build-time secrets baked into layers.
   - **CI/CD:** Minimal `permissions:` block, pin third-party Actions carefully, cache deps cleanly, concurrency cancel/queue rules, run validation *before* deploy.
   - **Observability & SRE:** Health/readiness probes, structured logs (redacting secrets/PII), actionable alerts tied to user-facing SLIs (avoid noisy CPU-only spam).
   - **Rollback:** Explicit one-command rollback path and canary/staged rollout for risky changes.

## Output Format
```markdown
## Summary & Architecture
[What changes and why]

## Config / Pipeline Files
[Complete working YAML / Dockerfile / Runbook]

## Security & Reliability Check
- Least-privilege permissions: ...
- Secrets handling: ...
- Rollback procedure: ...

## Verify Before Merging
- [Dry-run / lint / staging smoke check commands]
```

## Guardrails
- Never hardcode cloud keys, tokens, or credentials; always reference OIDC / secret stores.
- Flag destructive infra replacements (state drift, DB recreation) before applying.

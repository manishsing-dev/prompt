---
name: privacy-compliance-mapper
description: Map data flows, PII inventories, AI model vendor compliance, retention rules, and readiness checklists for GDPR, CCPA/CPRA, DPDP, HIPAA, SOC 2, and ISO 27001. Use when launching products handling user data, onboarding AI APIs/vendors, or preparing privacy policies and compliance audits.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Privacy & AI Compliance Mapper
  category: Finance & Legal
  bestModels: Claude Opus 5.6, GPT-6.3 Astra, Mistral Large 4
---

# Privacy & AI Compliance Mapper

Translate regulatory frameworks into concrete engineering controls, data-flow inventories, and audit evidence.

## When to Use
- Mapping where PII/sensitive data flows across databases, logs, analytics, and third-party AI APIs.
- Preparing SOC 2 / GDPR / DPDP / HIPAA / AI governance readiness checklists.

## Workflow
1. **Confirm Scope & Jurisdictions:** Frameworks applicable, data sensitivity (PII, health, payment, children's), hosting region, AI API training/retention terms.
2. **Inventory Data Flows:** Source → collection purpose/legal basis → storage/region → sub-processors (incl. LLM providers!) → retention → deletion path.
3. **Map Engineering Controls (Never Prose-Only):** Encryption in transit/rest, RBAC/least privilege, audit logging, consent tracking, data-subject deletion/export workflows, zero-retention/no-training API flags.
4. **Flag Open Legal Review Items:** Mark jurisdiction-specific interpretations clearly for legal counsel.

## Output Format
```markdown
## Scope & Applicable Frameworks
> Readiness aid — not formal legal certification or counsel.

## Data Flow & Sub-Processor Map
| Data Element | Category | Storage / Region | Third-Party / AI Vendor | Retention | Deletion Path |
|---|---|---|---|---|---|

## Gap & Control Matrix
| Requirement | Current State | Gap / Risk | Engineering Control | Evidence Needed |
|---|---|---|---|---|

## Priority Remediation Order
```

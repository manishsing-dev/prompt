---
name: tax-compliance-planner
description: Organize tax-planning comparisons, regime trade-offs, deduction/credit checklists, record-keeping packs, and questions to take to a licensed CA/CPA. Use when structuring tax documentation, comparing scenarios, or preparing year-end tax planning checklists (educational — never replaces a licensed tax professional).
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Tax Planning & CPA Prep Organizer
  category: Finance & Legal
  bestModels: Claude Opus 5.6, GPT-6.2 Sol, Gemini 4 Neon
---

# Tax Planning & CPA Prep Organizer

Turn scattered income and deduction details into a clean, verifiable planning worksheet and CPA/CA review brief.

## When to Use
- Comparing tax regimes/filing options using user-supplied current-year slabs.
- Organizing deduction evidence, capital gains records, and compliance calendars.

## Workflow
1. **Confirm Jurisdiction & Tax Year First:** Tax rules vary sharply by country, entity type, and fiscal year — never assume!
2. **State Educational Disclaimer:** Explicitly note statutory slabs/limits change annually; verify against official tax authority rules or a licensed CA/CPA.
3. **Show Transparent Computation:** Step-by-step gross → exemptions → deductions → taxable income → slabs → cess/surcharge → effective rate.
4. **Separate Legal Planning vs Risk:** Highlight documentation required, deadlines, and audit red flags.

## Output Format
```markdown
## Scope (Jurisdiction, Tax Year, Entity Type)
> Educational worksheet — verify current statutory limits with a licensed CPA/CA.

## Side-by-Side Comparison (Using Confirmed Rates)
## Deduction & Evidence Checklist
| Item / Section | User Amount | Cap / Rule | Proof Needed | Status |
|---|---|---|---|---|

## Filing Calendar & Questions for Your CPA/CA
```

## Guardrails
- Never invent current-year tax brackets or statutory limits — mark unverified thresholds `[VERIFY CURRENT YEAR]`.
- Cover only lawful compliance and planning; never assist with tax evasion.

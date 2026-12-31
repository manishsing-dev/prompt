# Agent Skills Library — All Sectors (`SKILL.md` Open Standard)

Every folder below follows the **Agent Skills open standard** ([agentskills.io](https://agentskills.io/home)), so the exact same `SKILL.md` works across **Claude Code, ChatGPT & Codex CLI, Gemini CLI, Cursor, VS Code, GitHub Copilot, Mistral Vibe, OpenCode, and Antigravity**.

## Complete Sector Index (**36 Skills**)

### Strategy, Prompting, Context & Quality (Meta / AI)
| Skill | Purpose |
|---|---|
| [`model-router`](./model-router/SKILL.md) | Pick optimal AI model, tier, effort level & cost trade-off |
| [`prompt-architect`](./prompt-architect/SKILL.md) | Convert rough requests into clean, model-adapted, eval-ready prompts |
| [`context-compactor`](./context-compactor/SKILL.md) | Compress long threads/logs/audits into lossless handoff briefs |
| [`eval-suite-designer`](./eval-suite-designer/SKILL.md) | Build golden test cases, adversarial probes & cross-model scorecards |
| [`skill-author`](./skill-author/SKILL.md) | Author & validate new `agentskills.io`-compliant `SKILL.md` packages |

### Software Engineering, Cloud & Security
| Skill | Purpose |
|---|---|
| [`deep-code-review`](./deep-code-review/SKILL.md) | Senior 360° code review covering bugs, security, complexity & patches |
| [`spec-driven-feature-builder`](./spec-driven-feature-builder/SKILL.md) | Build features end-to-end from ADR → schema → code → tests |
| [`root-cause-debugger`](./root-cause-debugger/SKILL.md) | Hypothesis-driven debugging & recurrence prevention |
| [`api-design-reviewer`](./api-design-reviewer/SKILL.md) | REST/GraphQL/OpenAPI contracts, breaking changes, authz & errors |
| [`database-schema-architect`](./database-schema-architect/SKILL.md) | Relational/NoSQL modeling, indexes, RLS & zero-downtime migrations |
| [`devops-cicd-engineer`](./devops-cicd-engineer/SKILL.md) | Dockerfiles, GitHub Actions, K8s/IaC, observability & runbooks |
| [`testing-qa-strategist`](./testing-qa-strategist/SKILL.md) | Test pyramids, edge-case matrices, flaky test fixes & QA checklists |
| [`security-auditor`](./security-auditor/SKILL.md) | OWASP, secrets, MCP/skill supply-chain & prompt-injection audits |

### Frontend, Design & Accessibility
| Skill | Purpose |
|---|---|
| [`frontend-architecture-builder`](./frontend-architecture-builder/SKILL.md) | Design tokens, semantic HTML, modern CSS, native dialogs & safe JS |
| [`ui-ux-accessibility-auditor`](./ui-ux-accessibility-auditor/SKILL.md) | Hierarchy, responsive/mobile clipping, WCAG 2.2 AA & CWV audits |

### Data, Analytics & RAG
| Skill | Purpose |
|---|---|
| [`structured-data-extractor`](./structured-data-extractor/SKILL.md) | Deterministic schema-bound JSON extraction with null-safety & quotes |
| [`data-analyst-sql-bi`](./data-analyst-sql-bi/SKILL.md) | CTE SQL, cohorts/funnels, KPI diagnostics & sanity checks |
| [`rag-pipeline-architect`](./rag-pipeline-architect/SKILL.md) | Chunking, hybrid search, reranking, ACL filtering & grounded citations |
| [`research-synthesizer`](./research-synthesizer/SKILL.md) | Steelman + critique + methodology audit for papers & reports |

### Product, Business & Operations
| Skill | Purpose |
|---|---|
| [`product-manager-prd`](./product-manager-prd/SKILL.md) | PRDs, non-goals, Given/When/Then criteria & guardrail metrics |
| [`startup-strategy-business-plan`](./startup-strategy-business-plan/SKILL.md) | Bottom-up TAM/SAM/SOM, unit economics, moat & pre-mortem risk analysis |
| [`project-operations-planner`](./project-operations-planner/SKILL.md) | WBS plans, milestones, RACI, RAID logs & meeting action trackers |

### Finance, Tax, Legal & Compliance
| Skill | Purpose |
|---|---|
| [`financial-analysis-modeling`](./financial-analysis-modeling/SKILL.md) | Budgets, loan/EMI math, unit economics & scenario sensitivity *(educational)* |
| [`tax-compliance-planner`](./tax-compliance-planner/SKILL.md) | Tax planning comparisons, deduction checklists & CPA prep *(educational)* |
| [`contract-risk-reviewer`](./contract-risk-reviewer/SKILL.md) | Plain-English contract review, red flags & redline playbook *(non-attorney)* |
| [`privacy-compliance-mapper`](./privacy-compliance-mapper/SKILL.md) | GDPR/DPDP/SOC 2/HIPAA data flows, AI vendor & control mapping |

### Marketing, Growth, Sales & Support
| Skill | Purpose |
|---|---|
| [`seo-content-strategist`](./seo-content-strategist/SKILL.md) | Intent-matched topic clusters, E-E-A-T briefs, outlines & metadata |
| [`growth-copywriting-gtm`](./growth-copywriting-gtm/SKILL.md) | JTBD positioning, GTM launch plans, conversion copy & experiments |
| [`sales-outreach-negotiation`](./sales-outreach-negotiation/SKILL.md) | Outreach sequences, discovery guides, objections & concession ladders |
| [`customer-support-triage`](./customer-support-triage/SKILL.md) | Ticket triage JSON, empathetic customer replies & internal note split |

### Career, Education, Health, Writing, Creative & Leadership
| Skill | Purpose |
|---|---|
| [`career-hiring-architect`](./career-hiring-architect/SKILL.md) | ATS resumes, JDs, objective scorecards, STAR banks & negotiation |
| [`curriculum-learning-designer`](./curriculum-learning-designer/SKILL.md) | 80/20 roadmaps, Bloom's Taxonomy courses, quizzes & Feynman guides |
| [`health-fitness-coach`](./health-fitness-coach/SKILL.md) | Periodized training, flexible nutrition & recovery *(educational)* |
| [`technical-writer-editor`](./technical-writer-editor/SKILL.md) | Audience-calibrated docs, RFCs, emails & sharp AI-cliché editing |
| [`multimodal-media-director`](./multimodal-media-director/SKILL.md) | Image, edit, video & realtime voice prompts (framing/lighting/continuity) |
| [`executive-communication-coach`](./executive-communication-coach/SKILL.md) | Difficult talks, BLUF board memos, crisis comms & objection trees |

## How to Install Into Any AI Agent
```bash
# Claude Code (global or project-local)
cp -r skills/<skill-name> ~/.claude/skills/

# OpenAI Codex CLI (project-local)
cp -r skills/<skill-name> .agents/skills/
```
Validate all skills locally with `node scripts/build-catalog.mjs --check`.

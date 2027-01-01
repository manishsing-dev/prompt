---
name: model-router
description: Recommend the optimal AI model, reasoning/effort level, and multi-model routing strategy for any task based on quality, coding accuracy, speed, API cost, context size, and open-weight/privacy constraints. Use when choosing between Claude, GPT-6, Gemini 4, Grok 4.7, DeepSeek, Kimi, Qwen, Mistral, or Muse models, or cutting LLM API costs.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: AI Model Router & Selector
  category: AI & Prompting
  bestModels: Claude Opus 5.6, GPT-6.2 Sol, Gemini Helium
---

# AI Model Router & Selector

Select the right model tier and effort dial for a task instead of defaulting every job to the most expensive flagship.

## When to Use
- Choosing a model for a new feature, pipeline, or coding agent.
- Cutting LLM API spend without sacrificing pass rate.
- Deciding between closed APIs and self-hosted open-weight models.

## Routing Framework (Dec 2026 Snapshot)
1. **Classify the task constraints** (ask only if critical info is missing):
   - **Task type:** routing/extraction, coding agent, writing, deep research, multimodal (audio/video/images), math/formal reasoning.
   - **Stakes & error cost:** low (drafts/triage) vs medium (production PRs) vs high (security/finance/irreversible changes).
   - **Volume & latency:** real-time UI, batch background, or occasional deep session.
   - **Privacy / hosting:** closed API allowed, EU/cloud-boundary required, or must self-host open weights.

2. **Start at the cheapest tier likely to pass, then define escalation:**
   - **Tier 0 (Ultra-Fast / Subagent Fleet):** `Muse Ember 1.1` ($0.07/$0.35), `GPT-6 Luna` ($0.10/$0.50), `Claude Haiku 5.5` (from $0.10/$0.50), `Mistral 5 Flash` ($0.21/$0.60), `DeepSeek-V4.1-Flash` ($0.30/$1.20 peak; half off-peak).
   - **Tier 1 (Daily Workhorse):** `Claude Sonnet 5.6` ($2/$10), `GPT-6.2 Sol` ($2/$10), `Gemini 4 Neon` ($3/$15), `Gemini Helium` ($1.50/$7.50), `Grok 4.7` ($2/$6 <200K), `Qwen4-Max` ($1.50/$4.50).
   - **Tier 2 (Flagship Default):** `Claude Opus 5.6` ($4/$20, #1 AA Index), `Gemini 4 Carbon` ($4/$20), `Kimi K3.1 Pro` (open weights, TB 4.1 64.14%).
   - **Tier 3 (Heavyweight Frontier):** `GPT-6.3 Astra` ($8/$40, #1 TB 4.1, persistent reasoning + audio/video), `Claude Fable 5.2` ($8/$40, long-horizon agentic work).

3. **Pair the choice with explicit API tuning:**
   - Effort/thinking level (`low`, `medium`, `high`, or DeepSeek `1–100`).
   - Caching strategy (byte-stable prefix, 1h TTL for long loops on Claude, `prompt_cache_key` on Grok 4.7).
   - Escalation trigger (when confidence/verification fails, bump one tier up).

## Output Format
```markdown
## Recommended Primary Model
- **Model:** [Exact name + tier]
- **Why:** [Task fit + benchmark/cost rationale]
- **API / Effort Settings:** [Concrete dial settings]

## Runner-Up / Budget Alternative
- **Model:** [Alternative + trade-off]

## Multi-Model Workflow (If Applicable)
- [Router / Worker / Reviewer split]

## Verify Before Committing
- [Test on 20–50 real inputs; compare cost-per-passing-task]
```

## Guardrails
- Always note that prices and leaderboards move rapidly — recommend verifying vendor pricing pages before locking budgets.
- Never recommend an unverified or deprecated model ID (e.g., avoid `gemini-4-argon`, `deepseek-v4-flash`, or GPT-6.3 `mode: "pro"` / `service_tier: "ultrafast"`).

## Companion Files
- Quick task→tier lookup & deprecated ID list: [`references/decision-matrix.md`](./references/decision-matrix.md)
- Runnable test fixtures (happy / edge / adversarial): [`evals/evals.json`](./evals/evals.json)

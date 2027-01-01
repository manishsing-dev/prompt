# Model Routing Quick Decision Matrix (Dec 23, 2026 Snapshot)

| Workload | Start Here | Escalate To | Budget / Open Weights | Key Dial |
|---|---|---|---|---|
| Routing, triage, JSON extraction | `Muse Ember 1.1` / `GPT-6 Luna` | `Claude Sonnet 5.6` | `DeepSeek-V4.1-Flash` (thinking off) | Native JSON Schema + `null` policy |
| Daily coding & PR review | `Claude Sonnet 5.6` / `GPT-6.2 Sol` | `Claude Opus 5.6` / `GPT-6.3 Astra` | `Kimi K3.1 Pro` / `Qwen4-35B-A3B` | `effort="medium"`, 1h prompt cache |
| Hard autonomous coding / bugs | `GPT-6.3 Astra` | Persistent reasoning loop | `Kimi K3.1 Pro` | Responses API, no `mode="pro"` |
| Deep analysis, writing, RFCs | `Claude Opus 5.6` | `Claude Fable 5.2` | `Mistral Large 4` | Explicit audience + completeness bar |
| Long-context research synthesis | `Gemini 4 Carbon` | `Claude Opus 5.6` | `DeepSeek-V4.1-Flash` (384K out) | Numbered report outline |
| Native audio / video / vision | `Gemini 4 Neon` | `GPT-6.3 Astra` | `Gemma 4` (local vision) | Send raw media, avoid lossy OCR |
| EU-sovereign / self-host | `Mistral Large 4` / `5 Flash` | `Kimi K3.1 Pro` (self-hosted) | `Qwen4-35B-A3B` | Verify license if >\$1B revenue |

## Deprecated / Avoid
- `gemini-4-argon` (retired/superseded alias — verify active Gemini 4 names)
- `deepseek-v4-flash` (use `DeepSeek-V4.1-Flash` / `1214` snapshot)
- GPT-6.3 `mode: "pro"` or `service_tier: "ultrafast"` (avoid unverified/unsupported tiers)

Always verify live vendor pricing & API IDs before locking production budgets.

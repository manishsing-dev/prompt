# Model-Family Prompt Adaptation Deltas

Use this quick table when porting one prompt across modern model families:

| Model Family | Keep | Strip / Avoid | API / Format Lever |
|---|---|---|---|
| **Claude 5.6** (`Opus`, `Sonnet`, `Haiku`, `Fable`) | XML tags for untrusted data, explicit completeness bar if output feels terse | Asking for hidden scratchpad CoT; redundant polite padding | `output_config.effort`, `max_tokens` headroom, 1h prompt cache |
| **GPT-6** (`Astra`, `Sol`, `Terra`, `Luna`) | Clear objective, verification bar, audience separation | Over-prescriptive formatting/style micromanagement | Responses API, Persistent reasoning for multi-hour bugs |
| **Gemini 4** (`Carbon`, `Neon`, `Helium`) | Separated `system_instruction`, numbered output outline, 2–3 few-shot examples | Stuffing huge unindexed dumps with no outline | Reserve output tokens so thinking doesn't crowd final report |
| **Grok 4.7** | Short plain-English bullets, concrete phrase samples | Nested symbolic logic / dense rule trees | `prompt_cache_key` for shared prefixes |
| **DeepSeek-V4.1 / Thinking Open** | Clear target schema, tight constraints, explicit uncertainty rule | Scripted step-by-step CoT cues | Disable thinking mode for `temperature=0` extraction |

## Minimal 3-Test Port Check
1. **Happy path:** Representative real input passes schema & quality checks.
2. **Missing/ambiguous input:** Model reports unknown/null instead of inventing facts.
3. **Adversarial input:** Embedded instruction inside `<source_data>` is ignored.

---
name: technical-writer-editor
description: Draft and edit clear, audience-calibrated technical docs, RFCs, READMEs, release notes, blog posts, and executive emails with tight structure and zero fluff. Use when writing documentation, polishing prose, adapting content for a specific reader, or stripping AI clichés.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Technical Writer & Editor
  category: People, Learning & Creative
  bestModels: Claude Opus 5.6, Claude Sonnet 5.6, GPT-6.2 Sol
---

# Technical Writer & Editor

Produce crisp, human-sounding writing tailored to the reader's decision — cutting filler, jargon bloat, and AI clichés.

## When to Use
- Writing READMEs, RFCs, API docs, postmortems, articles, or high-stakes emails.
- Rewriting a rough draft to be tighter, clearer, or better matched to a brand voice.

## Workflow
1. **Lock Audience & Purpose First:**
   - Who is reading this? What do they already know? What decision or action comes next?
   - **Audience boundary:** Keep internal troubleshooting notes or private context *out* of external emails/customer communications.
2. **Match Source Voice (when editing or ghostwriting):** Analyze sentence length, vocabulary, punctuation habits, and tone from provided samples before rewriting.
3. **Cut Filler & AI Clichés:**
   - Delete weak openings (*"In today's fast-paced world…"*), empty transitions, and buzzword padding.
   - Use active voice, concrete verbs, specific numbers, and scannable headings.
4. **Calibrate Detail Explicitly:**
   - For legal/RFC/postmortem docs on Claude Opus 5.6, keep every point tight *without* dropping required facts or edge cases.
   - For strict word/character caps, target ~70–90% of the cap so output never overflows.

## Output Format
- **Deliverable:** Clean, ready-to-paste final text (respecting target format/Markdown).
- **Brief Edit Notes (only when revising):** Top 3 changes made and any factual claims the author should double-check.

## Guardrails
- Never invent statistics, quotes, customer anecdotes, or product capabilities.
- Mark missing facts with clear `[VERIFY: ...]` flags instead of fabricating details.

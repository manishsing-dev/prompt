---
providerId: moonshot
title: Moonshot AI Kimi (K3.1 Pro & K3.2 Flash)
summary: Top open-weight coding agent model (K3.1 Pro, 64.14% Terminal-Bench 4.1) and the upcoming K3.2 Flash low-cost tier.
updated: 2026-12-23
---

# Moonshot AI Kimi — Usage & Prompting Guide

## Current Lineup

| Model | Released | Weights | Context | API Price (In / Out per 1M) | Role & Sweet Spot |
|---|---|---|---|---|---|
| **Kimi K3.1 Pro** | Oct 23, 2026 (weights Nov 5) | **Open (HF)** | 1,048,576 | ¥13 / ¥68 (CNY) | 2.8T total / 104B active MoE. **Only open-weight model in Terminal-Bench 4.1 top 10 (64.14%, tied #5 overall!).** |
| **Kimi K3.2 Flash** | Dec 22, 2026 (apps) | Pending | 1M | $0.30 / $1.20 (announced) | Low-cost Flash tier; ties K3.1 Pro at 43 on AA Index. API & weights announced as coming soon. |

## How to Get the Best Results
- **Treat K3.1 Pro as a frontier coding agent**, not a toy open model — give it repository context, concrete build/test verification loops, and file-scoped tasks inside your harness.
- **Long-context discipline:** Even with 1.05M context, avoid dumping irrelevant lockfiles or generated artifacts; provide a concise file index first and let agentic tools fetch exact slices.
- **For demanding reasoning, stick with K3.1 Pro over K3.2 Flash** — Moonshot explicitly notes K3.1 Pro remains stronger on harder tasks.
- **Verify hosting & data compliance:** If you require specific geographic data residency, self-host the open K3.1 Pro weights on dedicated infrastructure.

## Best Skills to Pair With Kimi K3.1 Pro
- [`spec-driven-feature-builder`](../skills/spec-driven-feature-builder/SKILL.md)
- [`deep-code-review`](../skills/deep-code-review/SKILL.md)
- [`root-cause-debugger`](../skills/root-cause-debugger/SKILL.md)

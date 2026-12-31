---
title: Multimodal & Media Prompting Guide
category: Multimodal
order: 10
readTime: 5 min
summary: Best practices for image generation, iterative editing, video/motion clips, native audio, voice agents, and UI/OCR vision analysis.
updated: 2026-12-23
---

# Multimodal & Media Prompting Guide

Modern AI workflows go far beyond text. Visual, video, and native audio models reward **concrete sensory and directorial language** — never vague hype adjectives.

## 1. Image Generation Formula (8 Slots)
Use only the slots you need, in priority order:
1. **Subject & Hero Detail:** Exact object/person, material, pose, age/texture.
2. **Action / Interaction:** What is happening in the frame.
3. **Environment / Setting:** Background props, era, surface, weather.
4. **Composition & Camera:** Shot type (close-up, wide, top-down), lens (`35mm`, `85mm`), aspect ratio, negative space for text.
5. **Lighting & Atmosphere:** Soft north-window light, golden-hour rim light, moody studio key light.
6. **Style / Medium:** Editorial photograph, architectural isometric render, linocut print, crisp flat UI icon.
7. **Exact Text (if any):** Put required copy inside quotes + font weight/placement.
8. **Constraints:** What to exclude (no watermarks, no surrounding device frames, clean palette).

*Avoid buzzword soup:* `"8k ultra realistic trending masterpiece HDR"` wastes signal — describe **lighting, material texture, and lens physics** instead.

## 2. Iterative Image Editing Rule
Always split edits into **CHANGE** vs **KEEP IDENTICAL**:
> **Change:** Replace the mug color with matte sage green ceramic.
> **Keep identical:** Exact hand position, background table grain, window shadow angle, and focal depth.

## 3. Video & Motion Prompting
- Limit each clip to **one clear primary camera move** (slow dolly-in, locked tripod, gentle pan left).
- Specify **start beat → motion → end beat** and pacing (slow/brisk/real-time).
- Include explicit audio/SFX direction if supported (`soft rain, warm room tone, no background music`).
- Keep character/wardrobe references consistent across shots.

## 4. Native Audio & Realtime Voice Agents
- **Audio understanding (e.g., GPT-6.3 Astra):** Pass raw audio directly instead of pre-transcribing — tone shifts, hesitation, crosstalk, and acoustic cues survive intact.
- **Realtime voice / speech-to-speech (e.g., Grok Realtime, GPT-Live):** Keep instructions in **short bullets**, specify fallback phrases, control language explicitly, and add a *Variety* rule so replies don't sound robotic.

## 5. Vision, OCR, Charts & UI Screenshots
- Always specify **spatial region + exact output schema** (*"Read the totals table bottom-right into JSON; output null for illegible digits"*).
- For UI audits, request exact coordinates/component names, contrast issues, clipping, and responsive fixes.
- Verify high-stakes numbers (invoices, medical/lab charts) with a second pass or deterministic parser.

Pair this guide with [`multimodal-media-director`](../skills/multimodal-media-director/SKILL.md) and [`ui-ux-accessibility-auditor`](../skills/ui-ux-accessibility-auditor/SKILL.md).

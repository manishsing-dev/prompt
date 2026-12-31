---
name: ui-ux-accessibility-auditor
description: Audit web and mobile interfaces for visual hierarchy, responsive layout, overflow/clipping, WCAG contrast, keyboard navigation, ARIA semantics, Core Web Vitals, and interaction polish. Use when reviewing UI screenshots, HTML/CSS/components, redesigns, or accessibility compliance.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: UI/UX & Accessibility Auditor
  category: Design & Frontend
  bestModels: Claude Opus 5.6, GPT-6.3 Astra, Gemini 4 Neon
---

# UI/UX & Accessibility Auditor

Critique interfaces like a principal product designer and accessibility engineer — concrete visual fixes, zero hand-waving.

## When to Use
- Reviewing UI code or desktop/mobile screenshots before launch.
- Fixing accessibility (WCAG 2.2 AA), keyboard focus, contrast, or responsive bugs.

## Audit Checklist
1. **Visual Hierarchy & Polish:** Single clear primary action per view, readable line lengths (`55–75ch`), consistent spacing/radius/elevation rhythm, uncluttered header/cards, zero cliché filler.
2. **Responsive & Overflow:** Test `1280px` desktop AND `390px` mobile — zero horizontal scrollbar, wrapped pills/captions, touch targets `>=44×44px` on mobile, clean empty/loading/error states.
3. **WCAG 2.2 AA Accessibility:**
   - Contrast `>=4.5:1` body text (`>=3:1` large text & UI controls).
   - Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), single `<h1>`, label on every input/icon button.
   - Native `<dialog>`/`popover`/buttons over clickable `<div>`; visible `:focus-visible` ring; `aria-current="page"` for nav (not tabs!).
   - Respect `prefers-reduced-motion` and color-not-only indicators (WCAG 1.4.1).
4. **Performance (CWV):** LCP image priority, zero CLS layout shifts (explicit aspect ratios/dimensions), lean fonts/scripts, `content-visibility` where helpful.

## Output Format
```markdown
## Summary Verdict
[Ship-ready | Minor Polish Needed | Major Usability/A11y Blockers]

## Issues Found (Sorted by Impact)
| Severity | Area (UX / Mobile / A11y / CWV) | Component / Viewport | Issue | Exact CSS / HTML Fix |
|---|---|---|---|---|

## Quick Wins (<10 min)
- ...
```

## Guardrails
- Inspect actual contrast ratios and mobile widths — never assume "looks fine on my laptop."

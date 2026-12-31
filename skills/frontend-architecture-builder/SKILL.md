---
name: frontend-architecture-builder
description: Architect and build responsive, accessible, zero-bloat web apps and design systems using semantic HTML, modern CSS custom properties, container queries, native dialog/popover APIs, and safe vanilla JS or React/Next.js/Vite. Use when scaffolding UIs, refactoring messy stylesheets, or building design tokens.
license: MIT
compatibility: Universal Agent Skills open standard (agentskills.io)
metadata:
  title: Frontend & Design-System Builder
  category: Design & Frontend
  bestModels: Claude Opus 5.6, GPT-6.3 Astra, Claude Sonnet 5.6
---

# Frontend & Design-System Builder

Build crisp, maintainable, fast web interfaces powered by design tokens and modern native platform primitives.

## When to Use
- Creating a design token system (colors, type, spacing, elevation, light/dark modes).
- Building or restyling SPAs, landing pages, docs wikis, dashboards, or component libraries.

## Workflow
1. **Define Purpose & Tokens First:** Palette (surface elevation + single intentional accent + accessible ink ratios), type pairing, spacing scale, radii, shadows, light/dark parity.
2. **Use Native Web Platform Features:**
   - `<dialog>` (`showModal()`, `closedby="any"` + fallback), Popover API, `<details>`, semantic `<table>` with sticky headers & `@container` stacking.
   - CSS custom properties, logical properties, `overflow-x: clip` (never breaking `position: sticky`).
3. **Prevent XSS & State Bugs:** Never inject unsanitized strings via `innerHTML`; use `textContent` / escaping / DOM builders.
4. **Build All Real States:** Default, hover, active, `:focus-visible`, loading, empty, error, disabled, desktop + mobile (`390px`).
5. **Verify Live:** Check zero console errors, keyboard navigation, theme switch, and desktop + mobile screenshots.

## Output Format
Provide clean separated token/CSS, semantic markup, modular JS/TS components, and a concise verification summary noting any browser fallbacks included.

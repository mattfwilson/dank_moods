# Moodboard Studio

## What This Is

A personal web app for exploring and applying visual/UI aesthetic styles to live website design system components. You describe a mood (via text prompt and/or reference image), an LLM generates a full design theme, and that theme is instantly applied across example page layouts — so you can feel whether a style actually works before committing to it in a real project.

## Core Value

Generate a mood, see it applied across real UI patterns immediately — so you can know if an aesthetic works before you build with it.

## Current Milestone: v1.1 Typography Intelligence

**Goal:** Make the LLM semantically aware of typography — choosing font families, weights, and styles that match the requested aesthetic, loaded dynamically via Google Fonts.

**Target features:**
- LLM prompt enhanced with typography reasoning (serif vs sans-serif, specific font families, font weight)
- Token schema extended to carry actual font family names and weight values
- Google Fonts dynamic loading when a theme is applied or generated
- CSS injector updated to inject font-family variables and insert Google Fonts link tags
- Accessibility guardrails (minimum legible weights, WCAG contrast unaffected)

## Requirements

### Validated

#### v1.1 Phase 07 — Schema Extension (Validated 2026-03-27)
- [x] Token schema extended with 5 new typography fields: `headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, `headingFontStyle` — all with `.default()` values for backward compatibility
- [x] `bodyFontWeight` minimum of 300 enforced at schema level (WCAG legibility floor)
- [x] All test fixtures updated; 105/105 tests pass; 0 TS2739 errors

#### v1.1 Phase 08 — Preset Typography Personalization (Validated 2026-03-27)
- [x] All 6 preset theme objects have distinct Google Fonts pairings (heading + body fonts) matched to each preset's visual aesthetic
- [x] No two presets share the same heading+body font combination
- [x] Shared typography constant replaced with per-preset typography overrides in presets.ts
- [x] SHARED_BASE type uses `Omit` to exclude 5 new typography fields; all 110 tests pass

#### v1.1 Phase 09 — Injector Enhancement (Validated 2026-04-01)
- [x] `applyTheme` injects `<link id="dm-font-heading">` and `<link id="dm-font-body">` with correct Google Fonts CSS2 API URLs
- [x] Italic `headingFontStyle` produces `ital,wght@0,N;1,N` URL format; normal produces `wght@N`
- [x] Font names normalized to Title Case before URL construction (spaces → `+` for CSS2 API)
- [x] 4 new CSS variables set on `document.body.style`: `--font-display`, `--font-serif`, `--font-weight-heading`, `--font-weight-body`
- [x] All 115 tests pass; existing `--font-sans`/`--font-mono` handling preserved unchanged (TYPO-07 satisfied)

### Active

#### v1.0 Requirements
- [ ] User can type a text prompt to generate a theme via LLM
- [ ] User can attach a reference image to inform LLM theme generation
- [ ] App falls back to preset themes when offline or when LLM is unavailable
- [ ] User can browse and apply built-in preset themes as starting points
- [ ] Generated theme covers: color palette, typography, shape & spacing, motion & feel
- [ ] Theme is applied live to design system components across example page layouts
- [ ] Example pages include: landing page, admin panel, tables-heavy page, cards-heavy page
- [ ] User can save generated themes for future reference
- [ ] User can return to saved themes and see them re-applied to example pages
- [ ] User can export design tokens (CSS variables) for every saved theme
- [ ] App is deployed and accessible online (Vercel)

#### v1.1 Requirements
- [ ] LLM infers font type (serif vs sans-serif) from aesthetic cues in text prompt and/or reference image
- [ ] LLM outputs specific Google Fonts family names for heading and body fonts
- [ ] LLM infers appropriate font weight range from aesthetic cues (e.g. "airy" → light, "brutalist" → black)
- [ ] App dynamically loads the LLM-selected Google Fonts when a theme is applied
- [ ] Font choices maintain legibility and do not compromise WCAG accessibility

### Out of Scope

- Multi-user support — this is a personal tool, no auth or sharing needed
- Custom component upload — uses a public free design system library
- Real-time collaboration — solo use only
- Mobile-native app — web-only
- Gradient text fills — deferred beyond v1.1

## Context

- Built for personal use to make aesthetic decisions faster during project ideation
- The design system library should be comprehensive enough to demonstrate real UI variety (tables, cards, forms, navigation, modals) — candidates include shadcn/ui, Radix + Tailwind, or similar
- Theme application works by mapping generated token values onto the design system's CSS variable layer
- LLM integration needs vision capability for image input (Claude or GPT-4o class)
- Offline fallback: if no LLM available, preset themes keep the app fully usable
- Google Fonts is the font loading mechanism — LLM outputs font family names, app resolves them at runtime

## Constraints

- **Deployment**: Vercel — must work as a static/serverless app
- **Design system**: Must be a public, free, comprehensive component library
- **LLM**: Must support multimodal input (text + image) for theme generation
- **Solo user**: No backend database required — local storage or simple file-based persistence is fine
- **Fonts**: Google Fonts only — no self-hosted or proprietary fonts

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| LLM-primary with preset fallback | Best of both worlds — surprising AI output when online, always usable offline | — Pending |
| Personal tool, no auth | Reduces complexity significantly, not needed for solo use | — Pending |
| Public design system library (TBD) | Avoids building components from scratch, keeps focus on theming | — Pending |
| Google Fonts for dynamic font loading | Huge free library, LLM knows it well, no bundling required | v1.1 |
| Gradient text deferred | Nice-to-have; font family + weight intelligence ships first | v1.1 |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd:transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-01 — Phase 09 (injector-enhancement) complete. v1.1 milestone complete.*

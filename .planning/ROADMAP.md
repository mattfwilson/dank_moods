# Roadmap: Moodboard Studio

## Overview

The project builds from a strict architectural dependency chain: the token schema is defined first because every other layer derives from it, then the theming engine and preset library make the app usable offline, then the example page canvases demonstrate the core differentiator against static data, then LLM generation is wired in with everything else already stable, then persistence and all export formats are added as purely additive layers, and finally the app is deployed to production. Each phase delivers a coherent, testable capability that the next phase builds on.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

### Milestone v1.0

- [x] **Phase 1: Token Schema** - Define the ThemeTokens contract, Zod validator, and WCAG accessibility enforcement (completed 2026-03-17)
- [x] **Phase 2: Theming Engine** - Build the CSS injector, preset theme library, Zustand store, and offline fallback (completed 2026-03-17)
- [x] **Phase 3: Preview Canvases** - Construct the shadcn/ui example page layouts that consume CSS variables (completed 2026-03-17)
- [x] **Phase 4: LLM Generation** - Wire up text + image prompting, the Vercel API route, and streaming generation (completed 2026-03-18)
- [ ] **Phase 5: Persistence, Export, and UX** - Add save/restore, history timeline, all export formats, keyboard shortcut, and URL sharing
- [ ] **Phase 6: Deployment** - Deploy the app to Vercel and verify it is publicly accessible

### Milestone v1.1 — Typography Intelligence

- [x] **Phase 7: Schema Extension** - Extend ThemeTokens with font family, weight, and style fields; enforce WCAG legibility floor in Zod (completed 2026-03-27)
- [ ] **Phase 8: Preset Typography Personalization** - Update all 6 presets with distinct real Google Fonts matched to their visual aesthetics
- [x] **Phase 9: Injector Enhancement** - Load Google Fonts dynamically, inject new CSS variables, normalize font name casing (completed 2026-04-01)
- [ ] **Phase 10: LLM System Prompt and CSS Bridge** - Teach the LLM font taxonomy + allowlist; add italic heading support; wire CSS variables and globals
- [ ] **Phase 11: Export Enhancement** - Add typography tokens (families, weights, heading style) to the CSS export output

## Phase Details

### Phase 1: Token Schema
**Goal**: The canonical ThemeTokens contract is defined and enforced — every downstream layer (CSS injector, LLM prompt, export service) derives from a single source of truth
**Depends on**: Nothing (first phase)
**Requirements**: GEN-06, TOK-01, TOK-02, TOK-03, TOK-04
**Success Criteria** (what must be TRUE):
  1. A TypeScript `ThemeTokens` interface exists covering all four token categories: semantic color palette (light/dark), typography, shape/spacing, and motion
  2. A Zod schema derived from the same canonical token list validates any object as a valid theme — invalid color formats, missing fields, and out-of-range values are caught before any CSS injection occurs
  3. A WCAG AA contrast checker function accepts a theme and returns pass/fail for each color pairing, with the contrast ratio value included
  4. A hex-to-HSL-channel converter produces the channel-only format shadcn/ui requires (e.g., `222.2 47.4% 11.2%`) from a standard hex input
**Plans**: 3 plans

Plans:
- [ ] 01-01-PLAN.md — Test infrastructure: Vitest config + failing stubs for schema, WCAG checker, and color converter
- [ ] 01-02-PLAN.md — ThemeTokens Zod schema + z.infer types + public barrel (TOK-01 through TOK-04)
- [ ] 01-03-PLAN.md — WCAG AA contrast checker + hex-to-HSL-channel converter (GEN-06)

### Phase 2: Theming Engine
**Goal**: Users can apply preset themes and see them immediately reflected across the app's UI — with no LLM and no backend required
**Depends on**: Phase 1
**Requirements**: GEN-03, GEN-04
**Success Criteria** (what must be TRUE):
  1. Selecting a preset theme causes all CSS custom properties on `:root` to update instantly with no page reload
  2. At least 6 curated preset themes are available to browse and apply
  3. When the browser is offline or the LLM API is unavailable, the app remains fully usable using the preset theme library
  4. A saved theme persists across page reloads — refreshing the browser restores the last active theme with no flash of the default style (no FOUC)
**Plans**: 5 plans

Plans:
- [x] 02-01-PLAN.md — Next.js App Router scaffold + shadcn/ui init (New York/Neutral/CSS vars) + install zustand, culori, jsdom
- [x] 02-02-PLAN.md — TDD: CSS variable injector (applyTheme via culori OKLCH, jsdom tests)
- [x] 02-03-PLAN.md — TDD: 6 preset ThemeTokens objects + PRESETS registry (schema-validated)
- [x] 02-04-PLAN.md — Zustand theme store + ThemeSync component + FOUC prevention script in layout.tsx
- [x] 02-05-PLAN.md — Theme browser UI: heading, mode toggle, swatch strip, live shadcn component preview

### Phase 3: Preview Canvases
**Goal**: Users can see any theme applied across two realistic example page layouts — making it possible to judge whether an aesthetic actually works in context
**Depends on**: Phase 2
**Requirements**: PREV-01, PREV-02, PREV-03
**Success Criteria** (what must be TRUE):
  1. A landing page canvas (hero, features, call-to-action, navigation) renders using the active theme's CSS variables across all UI elements
  2. An admin panel canvas (sidebar navigation, stats cards, data table) renders using the active theme's CSS variables across all UI elements
  3. Switching themes causes both canvases to re-theme instantly via CSS cascade — no layout flash, no React re-render of canvas content
  4. A toggle switches the canvas preview between light and dark mode, and the correct color set for each mode is applied immediately
**Plans**: 3 plans

Plans:
- [ ] 03-01-PLAN.md — LandingPageCanvas component: nav bar, hero, feature cards, CTA strip (PREV-01)
- [ ] 03-02-PLAN.md — shadcn Table install + AdminPanelCanvas component: sidebar, stats cards, data table (PREV-02)
- [ ] 03-03-PLAN.md — CanvasTabs component + ThemeBrowser wiring: replace ThemePreview, full-width layout (PREV-01, PREV-02, PREV-03)

### Phase 4: LLM Generation
**Goal**: Users can describe a mood in text or attach a reference image and receive a fully validated theme applied live to the preview canvases
**Depends on**: Phase 3
**Requirements**: GEN-01, GEN-02, GEN-05
**Success Criteria** (what must be TRUE):
  1. Typing a text prompt and submitting generates a complete theme that appears applied across both canvases — with no manual steps after submission
  2. Attaching a reference image alongside a prompt causes the generated theme to reflect the visual mood of that image
  3. A short narrative paragraph explaining the mood and intent of the generated theme is displayed alongside each result
  4. If the LLM returns an invalid color value or a structurally invalid token set, the app recovers gracefully (retry once, then fall back to nearest preset) without showing an error state to the user
  5. Theme generation progress is visible while the LLM is responding — the user can see that something is happening before the result appears
**Plans**: 3 plans

Plans:
- [ ] 04-01-PLAN.md — TDD Wave 0: failing test stubs for API route logic (retry/fallback, multimodal) and store extension (setGeneratedTheme, setMode sentinel)
- [ ] 04-02-PLAN.md — POST /api/generate route (Claude call, structured output, retry/fallback) + store extension (generatedTheme, generatedNarrative, setMode fix)
- [ ] 04-03-PLAN.md — PromptPanel component + ThemeBrowser wiring: prompt input, image attachment, narrative display, Generated swatch

### Phase 5: Persistence, Export, and UX
**Goal**: Users can save themes, revisit any past generation, export tokens in three formats, and share a theme via URL — all without a backend
**Depends on**: Phase 4
**Requirements**: MGT-01, MGT-02, MGT-03, EXP-01, EXP-02, EXP-03, UX-01, UX-02
**Success Criteria** (what must be TRUE):
  1. A user can save a theme with a name and return to a later session to find it still there, re-applicable to the preview canvases with one click
  2. A prompt history timeline shows all past generations in session order with a color swatch per entry — clicking any entry restores that theme
  3. A user can copy a CSS variables block (`:root` with custom properties) for any theme with one click
  4. A user can download a Tailwind config `extend` block and a Style Dictionary JSON file for any theme
  5. Pressing the spacebar regenerates the current theme without clicking any button
  6. A shareable URL encodes the active theme's token set as a query parameter — opening the URL in a new tab restores the exact theme
**Plans**: 4 plans

Plans:
- [ ] 05-01-PLAN.md — TDD: Export formatters (CSS variables, Tailwind config, Style Dictionary JSON) + download/clipboard utilities (EXP-01, EXP-02, EXP-03)
- [ ] 05-02-PLAN.md — TDD: Store extensions (save/delete/restore/history) + spacebar hook + URL encode/decode (MGT-01, MGT-02, MGT-03, UX-01, UX-02)
- [ ] 05-03-PLAN.md — UI: SaveThemeButton, ExportPopover, SavedThemesPanel, HistoryPanel + wire into ThemeBrowser (MGT-01, MGT-02, MGT-03, EXP-01, EXP-02, EXP-03)
- [ ] 05-04-PLAN.md — ThemeUrlLoader + spacebar wiring + human verification of full phase (UX-01, UX-02)

### Phase 6: Deployment
**Goal**: The app is live on Vercel and accessible to the user from any browser, with all features working in the production environment
**Depends on**: Phase 5
**Requirements**: DEP-01
**Success Criteria** (what must be TRUE):
  1. The app loads at a public Vercel URL with no build or runtime errors
  2. LLM generation works end-to-end in the deployed environment — a prompt submitted on the live URL returns a generated theme
  3. Theme persistence works in production — saving a theme and reloading the page restores it correctly
**Plans**: 1 plan

Plans:
- [ ] 06-01-PLAN.md — Add maxDuration to API route + Vercel CLI deploy + production smoke test (DEP-01)

### Phase 7: Schema Extension
**Goal**: The ThemeTokens contract carries real font family names and weight values — all downstream layers (injector, LLM, presets, export) can reference these fields without TypeScript errors, and persisted localStorage themes do not break
**Depends on**: Phase 6
**Requirements**: TYPO-01, TYPO-02
**Success Criteria** (what must be TRUE):
  1. `ThemeTokens` exposes `headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, and `headingFontStyle` fields — TypeScript accepts these across the entire codebase with no `any` casts
  2. All five new fields carry `.default()` values in the Zod schema so that a theme object missing these fields (e.g., a theme loaded from pre-v1.1 localStorage) passes validation without error
  3. The Zod schema rejects any theme where `bodyFontWeight` is below 300 — a saved theme with `bodyFontWeight: 200` fails validation
  4. Existing fields (`fontWeight`, `fontWeightBold`, `fontFamilySans`, `fontFamilyMono`) are preserved unchanged — no existing tests break
**Plans**: 3 plans

Plans:
- [x] 07-01-PLAN.md — TDD RED: Failing test stubs for 5 new typography fields (TYPO-01) and bodyFontWeight floor (TYPO-02)
- [x] 07-02-PLAN.md — TDD GREEN: Add 5 fields to typographySchema with .default() values + full regression (TYPO-01, TYPO-02)
- [x] 07-03-PLAN.md — Gap closure: Add 5 missing typography fields to 4 test fixture files (TS2739 fix)

### Phase 8: Preset Typography Personalization
**Goal**: Each of the 6 preset themes renders with a distinct font personality that matches its visual aesthetic — the app no longer looks typographically identical across all presets
**Depends on**: Phase 7
**Requirements**: TYPO-09
**Success Criteria** (what must be TRUE):
  1. Each of the 6 presets (`slate`, `ember`, `frost`, `midnight`, `forest`, `rose`) has a unique `headingFontFamily` and `bodyFontFamily` value — no two presets share the same font pairing
  2. All preset font family values are real names from the Google Fonts catalog — applying a preset causes the correct fonts to visually render in the browser (verified by switching presets offline, then online)
  3. The shared `SHARED` typography constant is removed; every preset defines its own complete typography object satisfying the updated schema
  4. Switching between presets in the browser shows visually distinct typography with no FOUF — heading and body fonts change on every preset switch
**Plans**: 1 plan
**UI hint**: yes

Plans:
- [x] 08-01-PLAN.md — Rename SHARED to SHARED_BASE, add per-preset Google Fonts typography, extend tests (TYPO-09)

### Phase 9: Injector Enhancement
**Goal**: Switching to any theme — generated or preset — causes the correct Google Fonts to load dynamically and render immediately, with all new CSS variables available to the component layer
**Depends on**: Phase 8
**Requirements**: TYPO-07
**Success Criteria** (what must be TRUE):
  1. Applying a theme triggers a `<link>` tag injection into `<head>` that requests exactly the two font families (heading and body) at only the weights used by that theme — no unused weight variants are loaded
  2. The CSS variables `--font-serif`, `--font-display`, `--font-weight-body`, and `--font-weight-heading` are set on the document when a theme is applied — inspecting the DOM confirms their values match the theme's token fields
  3. Font family names are normalized to Title Case before URL construction — a theme with `headingFontFamily: "space grotesk"` loads the same font as one with `"Space Grotesk"`
  4. The browser DevTools Network tab shows Google Fonts requests for the correct family names when a theme is switched
**Plans**: 2 plans

Plans:
- [x] 09-01-PLAN.md — TDD RED: Failing tests for Google Fonts link injection, italic URL format, normalization, and 4 new CSS variables (TYPO-07)
- [x] 09-02-PLAN.md — TDD GREEN: Implement injector enhancements to pass all tests (TYPO-07)

### Phase 10: LLM System Prompt and CSS Bridge
**Goal**: The LLM makes informed, aesthetic-appropriate font choices from a curated vocabulary — and those choices render correctly in the app via updated CSS variable wiring and a robust runtime fallback
**Depends on**: Phase 9
**Requirements**: TYPO-03, TYPO-04, TYPO-05, TYPO-06, TYPO-08
**Success Criteria** (what must be TRUE):
  1. Submitting a text prompt with a recognizable aesthetic cue (e.g., "brutalist", "romantic", "minimal") produces a generated theme whose font families are real names from the curated allowlist — not generic stacks or hallucinated commercial names
  2. Prompts implying a heavy aesthetic return heading font weights of 700–900; prompts implying an airy aesthetic return heading font weights of 200–400; body weight is always in the 300–500 range
  3. Editorial and fashion prompts produce themes where `headingFontStyle` is `"italic"` and the heading font family is one of the four fonts with expressive italic designs (Playfair Display, Cormorant Garamond, Lora, Fraunces)
  4. When the LLM outputs a font name not in the allowlist, the app silently falls back to an aesthetic-appropriate default font and continues rendering — no error is shown, no broken layout appears
  5. The `@theme inline` block in `globals.css` exposes `--font-serif` and `--font-display` as Tailwind CSS variables — shadcn/ui components that reference these variables render the correct font
**Plans**: TBD
**UI hint**: yes

### Phase 11: Export Enhancement
**Goal**: Users exporting a theme's CSS variables receive a complete token set — font families, weights, and heading style are included alongside color tokens
**Depends on**: Phase 10
**Requirements**: TYPO-10
**Success Criteria** (what must be TRUE):
  1. Copying the CSS variables export for any theme includes custom properties for `--heading-font-family`, `--body-font-family`, `--heading-font-weight`, `--body-font-weight`, and `--heading-font-style` in the `:root` block
  2. The exported CSS variables for a generated theme match the font values applied to the live preview — copy-pasting the export into a new project produces the same typography
  3. Themes that were saved before v1.1 (with no typography tokens) export gracefully using the default fallback values rather than producing empty or malformed CSS properties
**Plans**: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> 9 -> 10 -> 11

### Milestone v1.0

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Token Schema | 3/3 | Complete   | 2026-03-17 |
| 2. Theming Engine | 5/5 | Complete   | 2026-03-17 |
| 3. Preview Canvases | 3/3 | Complete   | 2026-03-17 |
| 4. LLM Generation | 3/3 | Complete   | 2026-03-18 |
| 5. Persistence, Export, and UX | 3/4 | In Progress|  |
| 6. Deployment | 0/1 | Not started | - |

### Milestone v1.1 — Typography Intelligence

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 7. Schema Extension | 2/3 | In Progress |  |
| 8. Preset Typography Personalization | 0/1 | Not started | - |
| 9. Injector Enhancement | 2/2 | Complete   | 2026-04-01 |
| 10. LLM System Prompt and CSS Bridge | 0/TBD | Not started | - |
| 11. Export Enhancement | 0/TBD | Not started | - |

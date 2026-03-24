# Roadmap: Moodboard Studio

## Overview

The project builds from a strict architectural dependency chain: the token schema is defined first because every other layer derives from it, then the theming engine and preset library make the app usable offline, then the example page canvases demonstrate the core differentiator against static data, then LLM generation is wired in with everything else already stable, then persistence and all export formats are added as purely additive layers, and finally the app is deployed to production. Each phase delivers a coherent, testable capability that the next phase builds on.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Token Schema** - Define the ThemeTokens contract, Zod validator, and WCAG accessibility enforcement (completed 2026-03-17)
- [x] **Phase 2: Theming Engine** - Build the CSS injector, preset theme library, Zustand store, and offline fallback (completed 2026-03-17)
- [x] **Phase 3: Preview Canvases** - Construct the shadcn/ui example page layouts that consume CSS variables (completed 2026-03-17)
- [x] **Phase 4: LLM Generation** - Wire up text + image prompting, the Vercel API route, and streaming generation (completed 2026-03-18)
- [ ] **Phase 5: Persistence, Export, and UX** - Add save/restore, history timeline, all export formats, keyboard shortcut, and URL sharing
- [ ] **Phase 6: Deployment** - Deploy the app to Vercel and verify it is publicly accessible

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

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Token Schema | 3/3 | Complete   | 2026-03-17 |
| 2. Theming Engine | 5/5 | Complete   | 2026-03-17 |
| 3. Preview Canvases | 3/3 | Complete   | 2026-03-17 |
| 4. LLM Generation | 3/3 | Complete   | 2026-03-18 |
| 5. Persistence, Export, and UX | 3/4 | In Progress|  |
| 6. Deployment | 0/1 | Not started | - |

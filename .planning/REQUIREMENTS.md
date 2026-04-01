# Requirements: Moodboard Studio

**Defined:** 2026-03-17
**Core Value:** Generate a mood, see it applied across real UI patterns immediately — so you can know if an aesthetic works before you build with it.

## v1 Requirements

### Generation

- [x] **GEN-01**: User can type a text prompt and receive a generated theme from the LLM
- [x] **GEN-02**: User can attach a reference image alongside a prompt for the LLM to use as mood context
- [x] **GEN-03**: App includes a library of curated preset themes usable as starting points
- [x] **GEN-04**: When offline or LLM unavailable, app falls back to preset themes automatically
- [x] **GEN-05**: LLM generates a short narrative explaining the mood and intent of each generated theme
- [x] **GEN-06**: All generated themes are validated programmatically against WCAG AA accessibility standards (contrast ratios, minimum font sizes, spacing legibility) before being applied

### Token Coverage

- [x] **TOK-01**: Generated theme includes a full semantic color palette (primary, secondary, accent, neutral, surface, destructive) for both light and dark modes
- [x] **TOK-02**: Generated theme includes typography tokens (font family pairing, size scale, font weights)
- [x] **TOK-03**: Generated theme includes shape and spacing tokens (border radius scale, component density: compact/default/relaxed)
- [x] **TOK-04**: Generated theme includes motion tokens (easing curves, transition duration)

### Preview Canvas

- [x] **PREV-01**: Theme is applied live to a landing page canvas (hero section, features, call-to-action, navigation)
- [x] **PREV-02**: Theme is applied live to an admin panel canvas (sidebar navigation, stats cards, data table)
- [x] **PREV-03**: User can toggle the preview canvas between light and dark mode

### Theme Management

- [x] **MGT-01**: User can save any theme with a name for future reference
- [x] **MGT-02**: User can return to a saved theme and see it re-applied to all preview canvases
- [x] **MGT-03**: User can browse a prompt history timeline showing past generations and restore any previous theme

### Export

- [x] **EXP-01**: User can copy a CSS variables block (`:root` with custom properties) for any theme
- [x] **EXP-02**: User can export a Tailwind config (`extend` block) for any theme
- [x] **EXP-03**: User can export a Style Dictionary JSON file (W3C design token format) for any theme

### UX

- [x] **UX-01**: User can press a keyboard shortcut (spacebar) to regenerate the current theme
- [x] **UX-02**: User can share a theme via URL (token set encoded as a query param — no backend required)

### Deployment

- [ ] **DEP-01**: App is deployed to Vercel and accessible online

## v1.1 Requirements

**Milestone:** Typography Intelligence
**Defined:** 2026-03-27

### Typography Intelligence

- [x] **TYPO-01**: ThemeTokens schema extended with `headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, and `headingFontStyle` fields — all backward-compatible via `.default()` so persisted localStorage themes do not break
- [x] **TYPO-02**: Body font weight minimum 300 enforced in Zod schema validation (WCAG legibility floor; weights 100–200 are never acceptable for body text)
- [ ] **TYPO-03**: LLM infers font type (serif vs sans-serif) from aesthetic cues in the text prompt and/or uploaded reference image
- [ ] **TYPO-04**: LLM outputs specific Google Fonts family names for heading and body text, chosen from a curated ~30-font allowlist baked into the system prompt
- [ ] **TYPO-05**: LLM selects heading and body font weights appropriate to the aesthetic feel (e.g. "airy" → 300, "brutalist" → 900); body weight constrained to 300–500
- [ ] **TYPO-06**: LLM selects italic as the default heading style for editorial, romantic, and fashion aesthetics; only applied to fonts with expressive italic designs (Playfair Display, Cormorant Garamond, Lora, Fraunces)
- [x] **TYPO-07**: App dynamically loads LLM-selected Google Fonts via CSS API v2 (`<link>` injection) when a theme is applied or generated
- [ ] **TYPO-08**: Font names are validated against the curated allowlist at runtime; hallucinated or unrecognized names fall back silently to an aesthetic-appropriate default font without showing an error
- [x] **TYPO-09**: All 6 preset themes updated with real Google Fonts family names matched to their visual aesthetics (removes shared Inter-only stack)
- [ ] **TYPO-10**: CSS export includes typography tokens (heading font family, body font family, weights, heading style) alongside color tokens

## v2 Requirements

### Preview Canvas (Extended)

- **PREV-04**: Theme applied live to a tables-heavy page canvas (filterable/sortable data table, pagination)
- **PREV-05**: Theme applied live to a cards-heavy page canvas (content card grid)

### UX

- **UX-03**: Side-by-side theme comparison view

### Export

- **EXP-04**: Figma Tokens plugin-compatible JSON export

## Out of Scope

| Feature | Reason |
|---------|--------|
| User authentication / accounts | Personal tool — localStorage persistence is sufficient |
| Real-time collaboration | Solo use only |
| Custom component upload | Sandboxed renderer is major scope; fixed design system (shadcn/ui) is the surface |
| Figma plugin | Separate distribution surface; JSON export covers the need |
| Native mobile app | Web-only |
| Component-level token overrides | Global token scales only; per-component granularity is indefinitely deferred |
| WCAG auditing UI | Accessibility is enforced at generation time (GEN-06), not surfaced as an audit tool |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| GEN-01 | Phase 4 | Complete |
| GEN-02 | Phase 4 | Complete |
| GEN-03 | Phase 2 | Complete |
| GEN-04 | Phase 2 | Complete |
| GEN-05 | Phase 4 | Complete |
| GEN-06 | Phase 1 | Complete |
| TOK-01 | Phase 1 | Complete |
| TOK-02 | Phase 1 | Complete |
| TOK-03 | Phase 1 | Complete |
| TOK-04 | Phase 1 | Complete |
| PREV-01 | Phase 3 | Complete |
| PREV-02 | Phase 3 | Complete |
| PREV-03 | Phase 3 | Complete |
| MGT-01 | Phase 5 | Complete |
| MGT-02 | Phase 5 | Complete |
| MGT-03 | Phase 5 | Complete |
| EXP-01 | Phase 5 | Complete |
| EXP-02 | Phase 5 | Complete |
| EXP-03 | Phase 5 | Complete |
| UX-01 | Phase 5 | Complete |
| UX-02 | Phase 5 | Complete |
| DEP-01 | Phase 6 | Pending |
| TYPO-01 | Phase 7 | Complete |
| TYPO-02 | Phase 7 | Complete |
| TYPO-03 | Phase 10 | Pending |
| TYPO-04 | Phase 10 | Pending |
| TYPO-05 | Phase 10 | Pending |
| TYPO-06 | Phase 10 | Pending |
| TYPO-07 | Phase 9 | Complete |
| TYPO-08 | Phase 10 | Pending |
| TYPO-09 | Phase 8 | Complete |
| TYPO-10 | Phase 11 | Pending |

**v1 Coverage:**
- v1 requirements: 22 total
- Mapped to phases: 22
- Unmapped: 0 ✓

**v1.1 Coverage:**
- v1.1 requirements: 10 total
- Mapped to phases: 10
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-17*
*Last updated: 2026-03-27 — v1.1 traceability filled in (Phases 7–11)*

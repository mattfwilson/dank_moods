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

**Coverage:**
- v1 requirements: 22 total
- Mapped to phases: 22
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-17*
*Last updated: 2026-03-17 after roadmap creation*

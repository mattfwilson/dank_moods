# Phase 9: Injector Enhancement - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-31
**Phase:** 09-injector-enhancement
**Areas discussed:** CSS variable name mapping, Italic URL construction, layout.tsx static fonts

---

## CSS Variable Name Mapping

| Option | Description | Selected |
|--------|-------------|----------|
| heading → --font-display | headingFontFamily → --font-display, bodyFontFamily → --font-serif. Aligns with layout.tsx Urbanist pattern. Phase 10 uses font-display Tailwind class on headings. | ✓ |
| heading → --font-serif | headingFontFamily → --font-serif, bodyFontFamily → --font-display. Semantic mismatch for sans-serif headings. | |

**User's choice:** heading → --font-display (recommended)
**Notes:** Aligns with existing layout.tsx convention (Urbanist = --font-display). All 4 variables: --font-display, --font-serif, --font-weight-heading, --font-weight-body.

---

## Italic URL Construction

| Option | Description | Selected |
|--------|-------------|----------|
| Combined roman + italic | ital,wght@0,{weight};1,{weight} — both axes in one link tag. Slightly heavier but complete. | ✓ |
| Italic-only | ital,wght@1,{weight} — lighter, roman not preloaded. | |

**User's choice:** Combined roman + italic
**Notes:** Avoids refetch when switching between rose and other presets. Rose preset (Playfair Display italic 700) is the primary test case.

---

## layout.tsx Static Fonts

| Option | Description | Selected |
|--------|-------------|----------|
| Keep layout.tsx unchanged | Urbanist stays as static fallback. Injector overrides on hydration. Zero changes in Phase 9. | ✓ |
| Remove Urbanist from layout.tsx | Cleaner but introduces brief FOUF before hydration. | |
| Leave for Phase 10 | Defer layout.tsx changes to globals.css phase. | |

**User's choice:** Keep layout.tsx unchanged
**Notes:** Single font switch on hydration is acceptable. Layout.tsx cleanup deferred to Phase 10 holistic review.

---

## Claude's Discretion

- Whether to extract a `titleCase()` helper or inline normalization
- Exact test assertion style for link tag href verification

## Deferred Ideas

- FOUF prevention for fonts on initial load — deferred; Urbanist fallback is sufficient
- globals.css `@theme inline` block — Phase 10 scope
- Removing Urbanist from layout.tsx — deferred to Phase 10

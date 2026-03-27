---
phase: 07-schema-extension
plan: "02"
subsystem: tokens
tags: [zod, typescript, schema, typography, tokens]

requires:
  - phase: 07-01
    provides: Failing TYPO-01/TYPO-02 test stubs in RED state

provides:
  - typographySchema extended with 5 new fields (headingFontFamily, bodyFontFamily, headingFontWeight, bodyFontWeight, headingFontStyle)
  - All TYPO-01/TYPO-02 tests passing (GREEN state)
  - Backward-compatible defaults for pre-v1.1 persisted themes
  - Preset SHARED typography object updated to carry all 14 typography fields

affects:
  - phase-08-preset-typography
  - phase-09-injector-enhancement
  - phase-10-llm-system-prompt

tech-stack:
  added: []
  patterns:
    - "Zod .default() fields make TypeScript input optional but output required — presets must explicitly carry defaults for roundtrip test equality"

key-files:
  created: []
  modified:
    - src/lib/tokens/schema.ts
    - src/lib/themes/presets.ts

key-decisions:
  - "Presets carry explicit default values for all 5 new fields — required for url-sharing roundtrip equality after Zod parse adds defaults"
  - "bodyFontWeight min(300) enforces WCAG legibility floor per D-05"
  - "All .default() values mirror schema defaults (Inter, 700, 400, normal)"

patterns-established:
  - "Zod schema extension pattern: add new fields with .default() after existing fields — no removal or reorder"
  - "Preset SHARED object must stay in sync with schema defaults when new optional fields are added"

requirements-completed: [TYPO-01, TYPO-02]

duration: 4min
completed: 2026-03-27
---

# Phase 07 Plan 02: Schema Extension Summary

**typographySchema extended with 5 backward-compatible Zod fields (headingFontFamily, bodyFontFamily, headingFontWeight, bodyFontWeight, headingFontStyle) — all TYPO-01/TYPO-02 tests GREEN, full 105-test suite passing**

## Performance

- **Duration:** ~4 min
- **Started:** 2026-03-27T16:04:39Z
- **Completed:** 2026-03-27T16:08:39Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- Added 5 new fields to `typographySchema` in schema.ts with Zod `.default()` values ensuring backward compat
- All 11 TYPO-01/TYPO-02 tests pass (GREEN state) along with all 10 existing TOK-01/TOK-04 tests
- Updated `SHARED` preset typography object in presets.ts to carry the 5 new fields explicitly
- Full test suite: 105 tests across 13 files, 0 failures

## Task Commits

1. **Task 1: Add 5 new fields to typographySchema (GREEN)** - `f4c9920` (feat)
2. **Task 2: Full regression test and TypeScript check** - `2ab8e9f` (fix — presets.ts deviation fix)

## Files Created/Modified

- `src/lib/tokens/schema.ts` - Added headingFontFamily, bodyFontFamily, headingFontWeight, bodyFontWeight, headingFontStyle to typographySchema
- `src/lib/themes/presets.ts` - Added same 5 fields to SHARED typography with matching defaults

## Decisions Made

- All 5 new fields use `.default()` so pre-v1.1 persisted themes without these fields parse successfully via backward-compat defaults
- `bodyFontWeight` min is 300 (not 100 like `fontWeight`) — WCAG legibility floor per D-05
- `headingFontStyle` is `z.string()` not `z.enum()` per D-06 — allows "italic", "oblique", and any future CSS font-style value

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] url-sharing roundtrip test failed after schema extension**
- **Found during:** Task 2 (Full regression test)
- **Issue:** `decodeThemeUrl` parses through Zod which applies defaults — returned object now has 5 extra fields vs `fixtureTokens` (slate preset which lacked the new fields). `expect(decoded).toEqual(fixtureTokens)` failed.
- **Fix:** Added all 5 new typography fields with their default values to the `SHARED` preset object in `presets.ts`. All presets now carry the full 14-field typography object, matching what Zod outputs after parse.
- **Files modified:** `src/lib/themes/presets.ts`
- **Verification:** `url-sharing.test.ts` roundtrip test passes; full suite 105/105
- **Committed in:** `2ab8e9f` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 — bug fix)
**Impact on plan:** Fix was essential for roundtrip test correctness. SHARED preset staying in sync with schema is a required invariant when adding new default fields. No scope creep.

## Issues Encountered

- Pre-existing TypeScript errors (5 errors in `injector.test.ts` and `wcag.test.ts` about missing sidebar color keys) exist and are out-of-scope — not caused by this plan's changes. These pre-date Phase 07 work.

## Known Stubs

None — all 5 new typography fields are fully wired with real default values. No placeholder data.

## Next Phase Readiness

- `ThemeTokens` type now carries `headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, `headingFontStyle`
- All presets have these fields populated — Phase 08 (preset typography personalization) can assign per-preset values
- Phase 09 (injector) can read `headingFontFamily` and `bodyFontFamily` from theme tokens and inject CSS variables

---
*Phase: 07-schema-extension*
*Completed: 2026-03-27*

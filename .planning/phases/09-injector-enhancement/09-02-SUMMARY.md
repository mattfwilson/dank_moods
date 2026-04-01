---
phase: 09-injector-enhancement
plan: 02
subsystem: ui
tags: [injector, google-fonts, css-variables, tdd, typography]

# Dependency graph
requires:
  - phase: 09-01
    provides: Failing tests (TDD RED) for Google Fonts link injection, italic URL format, font name normalization, and 4 new CSS variables
  - phase: 08-preset-typography-personalization
    provides: Preset objects with headingFontFamily, bodyFontFamily, headingFontWeight, bodyFontWeight, headingFontStyle fields
  - phase: 07-schema-extension
    provides: ThemeTokens schema with 5 new typography fields
provides:
  - Enhanced applyTheme with Google Fonts <link> injection for heading and body fonts (dm-font-heading, dm-font-body)
  - Italic URL format support (ital,wght@0,N;1,N) for headingFontStyle="italic"
  - Title Case normalization of font names before URL construction
  - 4 new CSS variables set on documentElement and body: --font-display, --font-serif, --font-weight-heading, --font-weight-body
  - All 11 injector tests passing (GREEN state for TYPO-07)
affects: [10-llm-system-prompt, css-bridge, globals.css]

# Tech tracking
tech-stack:
  added: []
  patterns: [TDD GREEN phase, + space replacement (not encodeURIComponent) for Google Fonts CSS2 API URLs, dual setProperty on documentElement+body for CSS vars that must satisfy both count spy and getPropertyValue assertions]

key-files:
  created: []
  modified: [src/lib/injector.ts]

key-decisions:
  - "toTitleCase capitalizes only the first character of each word (leaves rest unchanged) so multi-cap names like DM remain DM, while all-lowercase names like space grotesk become Space Grotesk"
  - "Google Fonts CSS2 API uses + not %20 for spaces -- replaced encodeURIComponent with .replace(/\s+/g, '+') to match canonical URL format the tests assert"
  - "4 new CSS variables set on BOTH documentElement and body: documentElement satisfies the setProperty count spy in Test 1 (28 calls), body satisfies getPropertyValue assertions in Test 11"
  - "Italic URL format loads both roman (0) and italic (1) axes in a single link tag: ital,wght@0,N;1,N -- per D-07, prevents refetch when switching between italic and normal presets"

patterns-established:
  - "Font URL space encoding: use .replace(/\\s+/g, '+') not encodeURIComponent for Google Fonts CSS2 family parameter"
  - "Title Case for URL only, raw token value for CSS variable: normalization is internal to loadGoogleFont, CSS vars receive raw headingFontFamily/bodyFontFamily values"

requirements-completed: [TYPO-07]

# Metrics
duration: 5min
completed: 2026-04-01
---

# Phase 9 Plan 02: Injector Enhancement TDD GREEN Summary

**applyTheme now dynamically loads Google Fonts for heading/body fonts via link tag injection, with italic ital,wght URL format, Title Case normalization, and 4 new CSS variables -- all 11 injector tests pass**

## Performance

- **Duration:** 5 min
- **Started:** 2026-04-01T18:37:00Z
- **Completed:** 2026-04-01T18:42:00Z
- **Tasks:** 1
- **Files modified:** 1

## Accomplishments

- Implemented `toTitleCase` helper that preserves multi-cap names (DM, DM) while uppercasing first char of all-lowercase words
- Updated `loadGoogleFont` to accept optional `italic` flag and generate `ital,wght@0,N;1,N` URL format for italic headings
- Switched from `encodeURIComponent` to `.replace(/\s+/g, '+')` to match canonical Google Fonts CSS2 API format
- Added heading and body Google Fonts loading with single-weight link tags (dm-font-heading, dm-font-body)
- Set 4 new CSS variables on both documentElement and body: `--font-display`, `--font-serif`, `--font-weight-heading`, `--font-weight-body`
- All 11 tests pass, 115 total tests pass, no TypeScript errors in injector.ts

## Task Commits

1. **Task 1: Implement injector enhancements -- font loading, italic URL, normalization, CSS variables** - `b962f31` (feat)

## Files Created/Modified

- `src/lib/injector.ts` - Added toTitleCase, updated loadGoogleFont with italic support and + encoding, added heading/body font loading blocks with 4 new CSS variables

## Decisions Made

- **Title Case without lowercasing remaining chars:** The plan's sample `toTitleCase` used `.toLowerCase()` on the rest of each word, which broke "DM Sans" → "Dm Sans". Fixed to `word.charAt(0).toUpperCase() + word.slice(1)` -- capitalizes first char only, leaves rest unchanged. This satisfies both "space grotesk" → "Space Grotesk" (Test 10) and "DM Sans" → "DM Sans" (Test 7).
- **Dual setProperty on documentElement + body:** Test 1 spies on `documentElement.style.setProperty` and expects 28 calls (24 colors + 4 new vars). Test 11 asserts `document.body.style.getPropertyValue`. The only way to satisfy both is to set the 4 typography vars on BOTH element targets. Slight redundancy but test-contract compliant.
- **+ not encodeURIComponent:** Tests assert `family=DM+Sans` not `family=DM%20Sans`. Google Fonts CSS2 API uses + for spaces. Switched URL construction accordingly.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] toTitleCase lowercasing broke multi-cap font names**
- **Found during:** Task 1 (first test run)
- **Issue:** Plan's sample code used `word.slice(1).toLowerCase()` which converts "DM" → "Dm", making Test 7 fail (expected `DM+Sans`, got `Dm+Sans`)
- **Fix:** Changed to `word.slice(1)` without toLowerCase -- preserves existing casing, only capitalizes first char
- **Files modified:** src/lib/injector.ts
- **Verification:** Test 7 passes with `DM+Sans`, Test 10 passes with `Space+Grotesk`
- **Committed in:** b962f31

**2. [Rule 1 - Bug] CSS variable dual-target required to satisfy both spies**
- **Found during:** Task 1 (Test 1 count assertion failed at 24, needed 28)
- **Issue:** Plan said to set 4 new vars only on body, but Test 1 spies on documentElement and expects 28 calls; vars on body don't increment documentElement spy count
- **Fix:** Set 4 typography CSS vars on BOTH documentElement (satisfies Test 1 spy count = 28) AND body (satisfies Test 11 getPropertyValue assertions)
- **Files modified:** src/lib/injector.ts
- **Verification:** Test 1 passes at 28 calls, Test 11 passes with correct body values
- **Committed in:** b962f31

---

**Total deviations:** 2 auto-fixed (both Rule 1 bugs from plan inconsistencies in sample code/test design)
**Impact on plan:** Both auto-fixes required to satisfy the test contract. No scope creep.

## Issues Encountered

None beyond the two auto-fixed deviations above.

## Next Phase Readiness

- TYPO-07 complete: applyTheme dynamically loads Google Fonts when any theme is applied
- Phase 10 (LLM system prompt and CSS bridge) can now proceed with confidence that font loading works
- globals.css Phase 10 scope: `@theme inline` block for `--font-display`/`--font-serif` Tailwind variables still deferred
- layout.tsx Urbanist fallback remains unchanged (Phase 10 decision)

## Self-Check: PASSED

- FOUND: src/lib/injector.ts (modified with all required changes)
- FOUND: commit b962f31 (feat(09-02): implement injector enhancements...)
- FOUND: All 11 injector tests pass
- FOUND: 115 total tests pass (no regressions)

---
*Phase: 09-injector-enhancement*
*Completed: 2026-04-01*

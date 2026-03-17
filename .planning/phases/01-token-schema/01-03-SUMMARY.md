---
phase: 01-token-schema
plan: 03
subsystem: testing
tags: [vitest, wcag, typescript, zod, shadcn]

# Dependency graph
requires:
  - phase: 01-token-schema/01-02
    provides: ThemeTokens and ShadcnColorSet types in schema.ts
provides:
  - WCAG AA contrast checker (checkContrast) verifying 7 semantic pairs in light and dark modes
  - Hex-to-HSL-channel converter (hexToHslChannels) for shadcn/ui CSS variable injection
  - Updated public barrel (index.ts) exposing all Phase 1 symbols
affects:
  - 02-theme-engine (checkContrast for GEN-06 validation before applying themes)
  - 04-llm-generation (hexToHslChannels for converting LLM hex output to shadcn CSS vars)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - WCAG 2.1 relative luminance using full-precision floats (no intermediate rounding)
    - Contrast ratio formula: (lighter + 0.05) / (darker + 0.05)
    - Alpha-stripping: 8-digit hex (#rrggbbaa) sliced to 6-digit before color math

key-files:
  created:
    - src/lib/tokens/wcag.ts
    - src/lib/tokens/color.ts
  modified:
    - src/lib/tokens/index.ts

key-decisions:
  - "WCAG AA threshold locked at 4.5:1 (not 3:1 large-text) — strict normal-text compliance"
  - "7 locked semantic pairs (foreground/background, primary-foreground/primary, secondary-foreground/secondary, muted-foreground/muted, accent-foreground/accent, destructive-foreground/destructive, card-foreground/card) — no dynamic pair selection"
  - "checkContrast never throws on failure — always returns a result object (passed: false)"
  - "No Math.round in relativeLuminance — intermediate luminance values are full-precision floats"

patterns-established:
  - "WCAG luminance pattern: linearize each channel individually, combine with 0.2126/0.7152/0.0722 coefficients"
  - "HSL rounding pattern: Math.round(x * 3600) / 10 for one decimal place on hue, same for saturation/lightness"

requirements-completed: [GEN-06]

# Metrics
duration: 2min
completed: 2026-03-17
---

# Phase 1 Plan 03: WCAG AA Contrast Checker and Hex-to-HSL Converter Summary

**WCAG 2.1 AA contrast checker and shadcn HSL-channel converter completing the Phase 1 token data contract layer — all 23 tests green across schema, wcag, and color suites**

## Performance

- **Duration:** ~2 min
- **Started:** 2026-03-17T19:07:31Z
- **Completed:** 2026-03-17T19:09:19Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments
- Implemented `checkContrast(theme)` validating 7 locked semantic color pairs in both light and dark modes against WCAG AA 4.5:1 threshold
- Implemented `hexToHslChannels(hex)` converting #rrggbb (or 8-digit #rrggbbaa with alpha stripping) to shadcn channel format "H S% L%"
- Updated `index.ts` barrel to re-export all Phase 1 public symbols — downstream phases import from a single entry point

## Task Commits

Each task was committed atomically:

1. **Task 1: Implement WCAG AA contrast checker (wcag.ts)** - `eb9881e` (feat)
2. **Task 2: Implement hex-to-HSL-channel converter (color.ts) and update barrel (index.ts)** - `94b960c` (feat)

**Plan metadata:** (docs commit — see below)

## Files Created/Modified
- `src/lib/tokens/wcag.ts` - WCAG 2.1 contrast checker: relativeLuminance, contrastRatio, checkContrast, ContrastPairResult/ModeContrastResults/ContrastCheckResult types
- `src/lib/tokens/color.ts` - hexToHslChannels converter with alpha-stripping and 1-decimal rounding
- `src/lib/tokens/index.ts` - Added re-exports for checkContrast (value + types) and hexToHslChannels from new modules

## Decisions Made
- WCAG AA threshold set at 4.5:1 (not 3:1 large-text — strict compliance per CONTEXT.md)
- Exactly 7 semantic pairs checked per mode, locked by CONTEXT.md — no runtime configuration
- checkContrast returns a result object on failure; never throws (GEN-06 compliance requirement)
- No intermediate rounding in relativeLuminance — full-precision floats throughout luminance calculation

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Phase 1 token data contract is complete: ThemeTokens Zod schema, WCAG AA checker, HSL converter, and unified barrel
- Phase 2 (theme engine) can import `checkContrast` from `src/lib/tokens` to enforce GEN-06 before applying any generated theme
- Phase 4 (LLM generation) can import `hexToHslChannels` to convert LLM hex output to shadcn CSS variable format

---
*Phase: 01-token-schema*
*Completed: 2026-03-17*

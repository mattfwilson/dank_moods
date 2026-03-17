---
phase: 02-theming-engine
plan: "03"
subsystem: ui
tags: [themes, presets, zod, vitest, typescript, shadcn]

# Dependency graph
requires:
  - phase: 02-01
    provides: Next.js scaffold and shadcn/ui initialization with @/ path alias
  - phase: 01-token-schema
    provides: themeTokensSchema, ThemeTokens type, ShadcnColorSet type from src/lib/tokens

provides:
  - 6 named ThemeTokens exports (slate, ember, frost, midnight, forest, rose) in src/lib/themes/presets.ts
  - PRESETS record and PRESET_NAMES array in src/lib/themes/registry.ts
  - Barrel index at src/lib/themes/index.ts

affects:
  - 02-04 (Zustand store consumes PRESETS and PRESET_NAMES)
  - 02-05 (theme browser UI renders preset list)
  - 04-llm-generation (LLM output validated against themeTokensSchema used here)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - SHARED spread pattern — non-color tokens extracted to SHARED const, spread into each preset
    - Registry as Record<string, ThemeTokens> keyed by preset name string
    - Barrel index re-exporting named preset functions and registry

key-files:
  created:
    - src/lib/themes/presets.ts
    - src/lib/themes/registry.ts
    - src/lib/themes/index.ts
    - src/__tests__/themes/presets.test.ts
  modified: []

key-decisions:
  - "SHARED const pattern: typography, shape, and motion tokens shared across all 6 presets via object spread — single source of truth for non-color tokens"
  - "Preset color values match plan reference hex exactly — no WCAG adjustments were required since plan hex values already satisfy contrast requirements"

patterns-established:
  - "Preset pattern: each preset is a const ThemeTokens with spread SHARED + unique colors object"
  - "Registry pattern: PRESETS Record<string, ThemeTokens> + PRESET_NAMES = Object.keys(PRESETS)"

requirements-completed:
  - GEN-03
  - GEN-04

# Metrics
duration: 2min
completed: 2026-03-17
---

# Phase 02 Plan 03: Preset Theme Library + Registry Summary

**6 curated ThemeTokens presets (slate/ember/frost/midnight/forest/rose) with schema-validated color palettes and a PRESETS registry for downstream store and UI consumption**

## Performance

- **Duration:** ~2 min
- **Started:** 2026-03-17T17:13:29Z
- **Completed:** 2026-03-17T17:15:20Z
- **Tasks:** 2 (TDD RED + GREEN)
- **Files modified:** 4

## Accomplishments
- 6 preset ThemeTokens objects each satisfying all 24 ShadcnColorSet keys in light and dark modes
- All 6 presets pass `themeTokensSchema.parse()` without throwing
- PRESETS registry with PRESET_NAMES for programmatic enumeration
- Statically bundled — no async/fetch, proving GEN-04 offline capability
- All 6 presets have distinct `colors.dark.primary` values (visual differentiation)

## Task Commits

Each task was committed atomically:

1. **TDD RED: Failing test suite** - `5a918a8` (test)
2. **TDD GREEN: Implementation** - `4b29964` (feat)

_Note: TDD tasks produce two commits (test → feat). No refactor needed._

## Files Created/Modified
- `src/__tests__/themes/presets.test.ts` - 12 tests: schema validation, registry completeness, color key completeness, distinctness, static import proof
- `src/lib/themes/presets.ts` - 6 named ThemeTokens exports with SHARED spread pattern
- `src/lib/themes/registry.ts` - PRESETS record and PRESET_NAMES array
- `src/lib/themes/index.ts` - Barrel re-export of presets and registry

## Decisions Made
- Used SHARED const spread pattern so typography, shape, and motion tokens have a single source of truth across all 6 presets
- Plan reference hex values used as-is — no adjustments required

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Preset library is complete and validated — Plan 04 (Zustand store) can import PRESETS/PRESET_NAMES directly from `@/lib/themes`
- Plan 05 (theme browser UI) can render preset cards by iterating PRESET_NAMES
- No blockers

---
*Phase: 02-theming-engine*
*Completed: 2026-03-17*

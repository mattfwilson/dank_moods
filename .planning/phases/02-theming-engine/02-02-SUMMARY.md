---
phase: 02-theming-engine
plan: 02
subsystem: ui
tags: [culori, oklch, css-variables, vitest, jsdom, tdd]

# Dependency graph
requires:
  - phase: 02-01
    provides: Next.js scaffold with shadcn/ui initialized and culori installed
  - phase: 01-token-schema
    provides: ThemeTokens and ShadcnColorSet types from src/lib/tokens/index.ts

provides:
  - applyTheme(tokens, mode) function that writes 24 shadcn CSS variables to document.documentElement in oklch() format
  - src/lib/injector.ts — core CSS injection mechanism for the theming engine
  - src/__tests__/lib/injector.test.ts — jsdom-based test coverage for DOM writes

affects:
  - 02-03-zustand-store (imports applyTheme to wire up theme switching)
  - 02-04-preset-themes (applyTheme is the runtime target for all presets)
  - 02-05-theme-browser (store calls applyTheme on preset selection)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "culori v4 API: use oklch() converter + formatCss() — not the deprecated convertOklch/formatOklch from plan docs"
    - "jsdom test environment via // @vitest-environment jsdom directive (overrides global 'node' default)"
    - "vi.spyOn for counting DOM side-effects in unit tests"
    - "@/ path alias added to vitest.config.ts resolve.alias — enables @/lib/ imports in test files"

key-files:
  created:
    - src/lib/injector.ts
    - src/__tests__/lib/injector.test.ts
  modified:
    - vitest.config.ts

key-decisions:
  - "culori v4 uses oklch() + formatCss() not convertOklch/formatOklch — plan referenced wrong API, auto-fixed to correct v4 API"
  - "Added @/ path alias to vitest.config.ts resolve.alias — required for @/lib/tokens and @/lib/injector imports in test files"
  - "applyTheme writes oklch(0 0 0) fallback for invalid hex — never throws, graceful degradation"

patterns-established:
  - "TDD pattern: test file created first with // @vitest-environment jsdom, RED commit, then implementation GREEN commit"
  - "Injector pattern: iterate Object.entries(colorSet), call setProperty('--key', hexToOklch(hex)) for each"

requirements-completed: [GEN-03]

# Metrics
duration: 2min
completed: 2026-03-17
---

# Phase 02 Plan 02: CSS Variable Injector (applyTheme) Summary

**TDD implementation of applyTheme() that converts hex color tokens to oklch() strings and writes all 24 shadcn CSS variables to document.documentElement using culori v4**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-17T17:10:21Z
- **Completed:** 2026-03-17T17:11:33Z
- **Tasks:** 2 (RED + GREEN)
- **Files modified:** 3

## Accomplishments
- applyTheme(tokens, 'dark'|'light') writes exactly 24 CSS variables to :root in oklch() format
- Full test coverage: setProperty call count, oklch format, light/dark mode switching, black/invalid hex fallback, no-throw guarantee
- Path alias @/ configured in vitest so all lib test files can use @/lib/ imports

## Task Commits

Each task was committed atomically:

1. **TDD RED: Failing injector tests** - `57e5955` (test)
2. **TDD GREEN: applyTheme implementation** - `427139f` (feat)

**Plan metadata:** (docs commit pending)

_Note: TDD tasks have two commits (test RED → feat GREEN)_

## Files Created/Modified
- `src/lib/injector.ts` - Exports applyTheme(tokens, mode); converts hex → oklch via culori, writes CSS vars to :root
- `src/__tests__/lib/injector.test.ts` - 6 tests in jsdom environment covering all behavior cases
- `vitest.config.ts` - Added resolve.alias for @/ → ./src path resolution

## Decisions Made
- Used culori v4 `oklch()` + `formatCss()` instead of plan-documented `convertOklch`/`formatOklch` (those functions don't exist in culori v4)
- Added @/ alias to vitest.config.ts resolve — necessary for test imports to match injector source imports
- Dynamic imports in tests (`await import("@/lib/injector")`) to avoid module caching across tests

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Used correct culori v4 API (oklch + formatCss)**
- **Found during:** TDD GREEN phase (implementation)
- **Issue:** Plan specified `import { parse, convertOklch, formatOklch } from 'culori'` but culori v4 exports `oklch` (converter function) and `formatCss` — `convertOklch` and `formatOklch` are undefined
- **Fix:** Used `oklch(parsed)` for conversion and `formatCss(converted)` for formatting to produce `oklch(...)` strings
- **Files modified:** src/lib/injector.ts
- **Verification:** All 6 tests pass with formatCss producing valid `oklch(...)` strings
- **Committed in:** 427139f (GREEN phase commit)

**2. [Rule 3 - Blocking] Added @/ path alias to vitest.config.ts**
- **Found during:** TDD RED phase (running tests)
- **Issue:** vitest.config.ts had no path alias, causing `@/lib/tokens` and `@/lib/injector` imports to fail
- **Fix:** Added `resolve.alias: { '@': path.resolve(__dirname, './src') }` to vitest.config.ts
- **Files modified:** vitest.config.ts
- **Verification:** Type imports from @/lib/tokens resolve correctly in test file
- **Committed in:** 57e5955 (RED phase commit)

---

**Total deviations:** 2 auto-fixed (1 bug — wrong API; 1 blocking — missing path alias)
**Impact on plan:** Both auto-fixes necessary for correctness. No scope creep.

## Issues Encountered
None beyond the deviations documented above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- applyTheme is ready for the Zustand store (02-03) to call on preset selection
- The test pattern (jsdom + vi.spyOn) is established for any future DOM-interacting tests
- @/ alias now works in both Next.js (tsconfig paths) and vitest (resolve.alias)

---
*Phase: 02-theming-engine*
*Completed: 2026-03-17*

---
phase: 04-llm-generation
plan: "01"
subsystem: testing
tags: [vitest, tdd, anthropic, zustand, red-baseline]

# Dependency graph
requires:
  - phase: 03-preview-canvases
    provides: ThemeTokens type, ThemeStore shape, injector.applyTheme, PRESETS registry
provides:
  - Failing test stubs for API route retry/fallback/multimodal content logic (GEN-01, GEN-02, GEN-05)
  - Failing test stubs for store setGeneratedTheme and 'generated' sentinel fix
affects:
  - 04-02 (must make api-route tests green)
  - 04-03 (must make store-generated tests green)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "TDD RED baseline: stub tests use throw new Error('stub') not it.skip() to ensure vitest counts them as failures"
    - "API route tests run in node environment (no jsdom directive) — no DOM needed for route logic"
    - "Store tests mock @/lib/injector and @/lib/themes to isolate Zustand state behavior"

key-files:
  created:
    - src/__tests__/llm-generation/api-route.test.ts
    - src/__tests__/llm-generation/store-generated.test.ts
  modified: []

key-decisions:
  - "Test stubs use throw new Error('stub') not it.todo() or it.skip() — vitest must count them as failures not skips to satisfy Nyquist rule"
  - "api-route tests import from @/app/api/generate/route which does not exist yet — module-not-found is a valid RED state"
  - "store-generated tests do not use jsdom environment — node default is correct for Zustand store behavior tests"

patterns-established:
  - "Pattern 1: llm-generation test directory at src/__tests__/llm-generation/ for all Phase 4 test files"
  - "Pattern 2: VALID_THEME fixture inlined in each test file (not shared) to keep each file self-contained"

requirements-completed:
  - GEN-01
  - GEN-02
  - GEN-05

# Metrics
duration: 2min
completed: 2026-03-18
---

# Phase 4 Plan 01: LLM Generation Test Stubs Summary

**14 RED failing test stubs across two files establishing the TDD baseline for Phase 4 retry/fallback, multimodal content, and store 'generated' sentinel logic**

## Performance

- **Duration:** ~2 min
- **Started:** 2026-03-18T05:11:05Z
- **Completed:** 2026-03-18T05:12:24Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- 8 RED stub tests for `POST /api/generate` route covering valid output, retry on Zod failure, retry on WCAG failure, both-attempts fallback, base64 image content block, text-only content block, and narrative in response
- 6 RED stub tests for ThemeStore extension covering setGeneratedTheme fields, 'generated' sentinel preset, setPreset interplay, and setMode dispatch with generated tokens
- All 41 pre-existing tests remain green — zero regressions

## Task Commits

Each task was committed atomically:

1. **Task 1: Write failing test stubs — API route logic** - `55b315d` (test)
2. **Task 2: Write failing test stubs — store extension** - `4460e72` (test)

## Files Created/Modified

- `src/__tests__/llm-generation/api-route.test.ts` - 8 RED stubs for GEN-01 retry/fallback, GEN-02 multimodal content, GEN-05 narrative; mocks @anthropic-ai/sdk
- `src/__tests__/llm-generation/store-generated.test.ts` - 6 RED stubs for setGeneratedTheme, 'generated' sentinel, setMode with generated theme; mocks @/lib/injector and @/lib/themes

## Decisions Made

- Used `throw new Error("stub")` rather than `it.todo()` so vitest counts stubs as FAIL not SKIP — required for Nyquist validation
- api-route.test.ts imports from `@/app/api/generate/route` (does not exist yet) — module-not-found at runtime is the correct RED state for Plan 02 to fix
- No jsdom environment directive on either file — node environment is correct for API route logic and Zustand store tests

## Deviations from Plan

None — plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- RED baseline established for Plan 02 (API route implementation — makes api-route.test.ts green)
- RED baseline established for Plan 03 (store extension — makes store-generated.test.ts green)
- All pre-existing tests green; no regressions introduced

---
*Phase: 04-llm-generation*
*Completed: 2026-03-18*

## Self-Check: PASSED

- src/__tests__/llm-generation/api-route.test.ts: FOUND
- src/__tests__/llm-generation/store-generated.test.ts: FOUND
- .planning/phases/04-llm-generation/04-01-SUMMARY.md: FOUND
- Commit 55b315d: FOUND
- Commit 4460e72: FOUND

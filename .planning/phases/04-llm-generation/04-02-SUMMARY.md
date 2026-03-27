---
phase: 04-llm-generation
plan: 02
subsystem: api
tags: [anthropic-sdk, zod, zustand, next-app-router, wcag, structured-output, claude]

# Dependency graph
requires:
  - phase: 04-01
    provides: Test stubs for api-route and store-generated that this plan makes green
  - phase: 01-token-schema
    provides: themeTokensSchema, checkContrast, hexToHslChannels used in route validation
  - phase: 02-theming-engine
    provides: PRESETS for hue-distance fallback, applyTheme for store actions
provides:
  - POST /api/generate route with Claude structured output, retry logic, and preset fallback
  - Theme store extended with generatedTheme, generatedNarrative, setGeneratedTheme
  - setMode sentinel fix for activePreset='generated'
affects:
  - 04-03 (PromptPanel UI reads from generatedNarrative, calls setGeneratedTheme)
  - 05-history (reads generatedTheme/generatedNarrative from store)

# Tech tracking
tech-stack:
  added:
    - "@anthropic-ai/sdk@0.79.0 — Anthropic API client with messages.parse() and zodOutputFormat helper"
  patterns:
    - "Route exports callWithRetryForTest for unit testing without HTTP transport layer"
    - "zodOutputFormat takes 1 arg (schema only), returns parsed_output not output_parsed"
    - "hexToHslChannels returns 'H S% L%' string — parse hue with parseFloat(str.split(' ')[0])"
    - "Test mock pattern: vi.fn().mockImplementation(function(){}) with constructor semantics"
    - "vi.resetAllMocks() in beforeEach for clean mock state between module-cached imports"

key-files:
  created:
    - src/app/api/generate/route.ts
  modified:
    - src/store/theme-store.ts
    - src/__tests__/llm-generation/api-route.test.ts
    - src/__tests__/llm-generation/store-generated.test.ts

key-decisions:
  - "zodOutputFormat(schema) takes 1 argument in SDK 0.79.0 — plan showed 2-arg variant which is wrong"
  - "Response field is parsed_output not output_parsed — SDK 0.79.0 naming differs from plan's research"
  - "hexToHslChannels returns HSL string format — nearestPresetByHue must parse hue from string not destructure object"
  - "WCAG-passing fixture needs specific colors: primary=#4f46e5 (6.3:1), destructive=#b91c1c (6.5:1), muted-foreground=#475569"
  - "Test isolation: vi.resetAllMocks() required (not clearAllMocks) to clear mockResolvedValueOnce queues"

patterns-established:
  - "API route: callWithRetryForTest export pattern for unit testing Next.js route handlers"
  - "Store: generatedTheme persists through setPreset switches (deactivated not cleared)"
  - "Store: activePreset='generated' sentinel — setMode checks sentinel before PRESETS lookup"

requirements-completed: [GEN-01, GEN-02, GEN-05]

# Metrics
duration: 9min
completed: 2026-03-18
---

# Phase 4 Plan 02: LLM Generation API Route and Store Extension Summary

**Claude API route with Zod structured output, 2-attempt retry/WCAG validation, hue-distance preset fallback, and Zustand store extended with generatedTheme/generatedNarrative/setGeneratedTheme sentinel fix**

## Performance

- **Duration:** 9 min
- **Started:** 2026-03-18T01:14:09Z
- **Completed:** 2026-03-18T01:23:38Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments
- Implemented `POST /api/generate` route using `@anthropic-ai/sdk` `messages.parse()` with `zodOutputFormat` for typed Claude structured output
- Retry/fallback logic: 2 attempts on Zod schema failure or WCAG contrast failure, then falls back to nearest preset by hue distance
- Multimodal support: optional base64 image block pushed before text block in content array
- Extended `useThemeStore` with `generatedTheme`, `generatedNarrative`, `setGeneratedTheme`, and fixed `setMode` to handle `activePreset === 'generated'` sentinel
- All 14 Plan 01 test stubs now pass (8 api-route + 6 store-generated); full suite 55/55 green; Next.js build succeeds

## Task Commits

1. **Task 1: Install @anthropic-ai/sdk and implement POST /api/generate route** - `5f2f87d` (feat)
2. **Task 2: Extend theme-store with generatedTheme, generatedNarrative, setGeneratedTheme, and setMode fix** - `7a3bb92` (feat)

**Plan metadata:** *(forthcoming)*

## Files Created/Modified
- `src/app/api/generate/route.ts` — POST handler with callClaude, callWithRetry, nearestPresetByHue; exports callWithRetryForTest for tests
- `src/store/theme-store.ts` — Extended with generatedTheme/generatedNarrative state, setGeneratedTheme action, setMode sentinel fix
- `src/__tests__/llm-generation/api-route.test.ts` — 8 test bodies implemented (was all stubs)
- `src/__tests__/llm-generation/store-generated.test.ts` — 6 test bodies implemented (was all stubs)
- `package.json` / `package-lock.json` — @anthropic-ai/sdk@0.79.0 added

## Decisions Made
- `zodOutputFormat` in SDK 0.79.0 takes 1 argument only (schema) — plan's research showed 2-arg variant which doesn't match the installed version
- Response property is `parsed_output` not `output_parsed` — SDK naming differs from research doc
- `hexToHslChannels` returns a string `"H S% L%"` not an object `{h, s, l}` — `nearestPresetByHue` parses hue with `parseFloat(str.split(" ")[0])`
- Test WCAG-passing fixture requires careful color selection: `#4f46e5` (6.3:1 with white), `#b91c1c` for destructive (6.5:1 with white), `#475569` for muted-foreground on `#f1f5f9` (6.9:1)
- `vi.resetAllMocks()` required in `beforeEach` (not `clearAllMocks`) to properly reset `mockResolvedValueOnce` queues between tests

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] zodOutputFormat API mismatch — 1 arg not 2**
- **Found during:** Task 1 (Next.js build verification)
- **Issue:** Plan specified `zodOutputFormat(schema, "theme")` but SDK 0.79.0 `zodOutputFormat` takes only 1 argument; TypeScript build error
- **Fix:** Changed to `zodOutputFormat(generateOutputSchema)` (1-arg form)
- **Files modified:** `src/app/api/generate/route.ts`
- **Verification:** Next.js build succeeded
- **Committed in:** `7a3bb92` (Task 2 commit, bundled with other fixes)

**2. [Rule 3 - Blocking] Response field name mismatch — parsed_output not output_parsed**
- **Found during:** Task 1 (test implementation)
- **Issue:** Plan's research doc referenced `response.output_parsed` but SDK 0.79.0 uses `response.parsed_output`
- **Fix:** Updated route to use `response.parsed_output`; updated test mocks to match
- **Files modified:** `src/app/api/generate/route.ts`, `src/__tests__/llm-generation/api-route.test.ts`
- **Verification:** All 8 api-route tests pass
- **Committed in:** `7a3bb92`

**3. [Rule 3 - Blocking] hexToHslChannels returns string not object — nearestPresetByHue fix**
- **Found during:** Task 1 (Next.js build verification)
- **Issue:** Plan's Pattern 4 showed `const { h: targetH } = hexToHslChannels(primaryHex)` but the function returns a string `"H S% L%"`, not `{ h, s, l }`. TypeScript build error: Property 'h' does not exist on type 'String'
- **Fix:** Added `parseHue(hslString)` helper that extracts hue via `parseFloat(str.split(" ")[0])`
- **Files modified:** `src/app/api/generate/route.ts`
- **Verification:** Next.js build succeeded; nearestPresetByHue logic preserved
- **Committed in:** `7a3bb92`

---

**Total deviations:** 3 auto-fixed (all Rule 3 — blocking API mismatches between plan's research and installed SDK version)
**Impact on plan:** All auto-fixes corrected SDK API surface differences; no scope changes. Core architecture and logic match plan exactly.

## Issues Encountered
- WCAG validation in test fixtures was non-trivial: `#6366f1` (indigo-500) with white foreground yields 4.47:1 — just below the 4.5:1 threshold. Switched dark-mode primary/accent to `#4f46e5` (indigo-600, 6.3:1). Also `#ef4444` red with white is 4.39:1 — switched to `#b91c1c` (red-700, 6.5:1). Required careful per-pair calculation for both light and dark modes.
- Vitest mock isolation: `vi.clearAllMocks()` does not clear `mockResolvedValueOnce` queues — `vi.resetAllMocks()` required

## User Setup Required
None — no external service configuration required for tests. The `ANTHROPIC_API_KEY` environment variable is needed for production use but not for unit tests (API is mocked).

## Next Phase Readiness
- API route (`POST /api/generate`) fully implemented and tested — ready for PromptPanel UI integration
- Store fields `generatedTheme`, `generatedNarrative`, `setGeneratedTheme` ready for Phase 4 Plan 03 (PromptPanel component)
- All 14 Plan 01 stubs now green; full suite 55/55

---
*Phase: 04-llm-generation*
*Completed: 2026-03-18*

## Self-Check: PASSED

- FOUND: `src/app/api/generate/route.ts`
- FOUND: `src/store/theme-store.ts`
- FOUND: commit `5f2f87d` (Task 1)
- FOUND: commit `7a3bb92` (Task 2)
- Tests: 55/55 pass (`npx vitest run`)

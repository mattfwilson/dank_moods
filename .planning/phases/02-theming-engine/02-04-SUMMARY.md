---
phase: 02-theming-engine
plan: "04"
subsystem: ui
tags: [zustand, next.js, theming, localStorage, fouc, hydration]

# Dependency graph
requires:
  - phase: 02-02
    provides: applyTheme(tokens, mode) injector writing OKLCH CSS variables to :root
  - phase: 02-03
    provides: PRESETS registry with 6 ThemeTokens objects (slate, ember, frost, midnight, forest, rose)
provides:
  - useThemeStore hook (activePreset, activeMode, setPreset, setMode) via src/store/theme-store.ts
  - ThemeSync component for post-hydration localStorage sync via src/components/ThemeSync.tsx
  - FOUC prevention script in layout.tsx head — restores saved preset CSS before React paints
  - localStorage persistence of preset name via 'activeTheme' key
  - Zero-flash page reload behavior for theme persistence
affects:
  - 02-05-theme-browser (uses useThemeStore to read/set activePreset; uses setPreset on swatch clicks)
  - 03-component-canvas (consumes useThemeStore for active theme state)
  - all phases using layout.tsx

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Zustand store with manual localStorage.setItem (no persist middleware) to avoid SSR hydration mismatch
    - ThemeSync 'use client' component pattern — mounts in layout body, runs single useEffect to sync store after hydration
    - FOUC prevention via dangerouslySetInnerHTML inline script in <head> with minified hex preset map
    - Store initializes with default preset (slate) — no localStorage read at init time (SSR safe)
    - FOUC script applies 3 key CSS variables (background/foreground/primary) before paint; runtime injector applies full 22-variable set on hydration

key-files:
  created:
    - src/store/theme-store.ts
    - src/components/ThemeSync.tsx
  modified:
    - src/app/layout.tsx

key-decisions:
  - "No Zustand persist middleware — manual localStorage.setItem in setPreset only (prevents SSR hydration mismatch per CONTEXT.md explicit decision)"
  - "FOUC script uses direct hex values for background/foreground/primary (not OKLCH) — simpler inline script, browsers accept hex in setProperty, runtime injector applies full OKLCH set immediately after hydration"
  - "foucScript defined as minified single-line string constant outside RootLayout to keep HTML payload small"

patterns-established:
  - "Pattern: Zustand store for theme state — never read localStorage at module init; use ThemeSync useEffect for client-side sync"
  - "Pattern: FOUC prevention — inline dangerouslySetInnerHTML script in <head>, try/catch, hex values only, under 50 lines"

requirements-completed: [GEN-03, GEN-04]

# Metrics
duration: 2min
completed: 2026-03-17
---

# Phase 2 Plan 04: Theme Store, ThemeSync, and FOUC Prevention Summary

**Zustand theme store with localStorage persistence, ThemeSync hydration component, and inline FOUC script restoring saved preset hex values before React paints**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-17T17:17:07Z
- **Completed:** 2026-03-17T17:19:00Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments
- Created `useThemeStore` Zustand store — tracks activePreset ('slate' default) and activeMode, with setPreset writing to localStorage and calling applyTheme synchronously
- Created `ThemeSync` client component — mounts in layout body, reads localStorage on mount, calls setPreset to sync JS store state after hydration
- Updated `layout.tsx` with inline FOUC prevention script containing all 6 preset dark-mode hex mappings and ThemeSync mount

## Task Commits

Each task was committed atomically:

1. **Task 1: Create Zustand theme store and ThemeSync component** - `89dde27` (feat)
2. **Task 2: Add FOUC prevention script and mount ThemeSync in layout.tsx** - `39afeb1` (feat)

**Plan metadata:** (docs commit — see below)

## Files Created/Modified
- `src/store/theme-store.ts` - Zustand store: useThemeStore with activePreset, activeMode, setPreset, setMode
- `src/components/ThemeSync.tsx` - Client component that reads localStorage on mount and calls setPreset to sync store
- `src/app/layout.tsx` - Updated with FOUC prevention script in <head> and <ThemeSync /> in <body>

## Decisions Made
- No Zustand `persist` middleware used — manual `localStorage.setItem` in `setPreset` only, per CONTEXT.md decision. Avoids SSR hydration mismatch where server has no localStorage.
- FOUC script uses hex values (not OKLCH) — simpler inline script since browsers accept hex in `setProperty`; runtime injector applies full OKLCH 22-variable set within milliseconds on hydration. Color accuracy in the FOUC window (measured in ms) is not observable.
- `foucScript` is a minified single-line string constant to keep HTML payload small.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Theme store is fully wired to injector and preset registry
- ThemeSync mounts in layout — page reload restores saved theme with zero flash
- Plan 05 (theme browser UI) can now use `useThemeStore` directly: read `activePreset` for active swatch highlight, call `setPreset(name)` on swatch click
- All 41 existing tests continue to pass after these changes

---
*Phase: 02-theming-engine*
*Completed: 2026-03-17*

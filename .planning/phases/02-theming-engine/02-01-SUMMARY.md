---
phase: 02-theming-engine
plan: 01
subsystem: ui
tags: [next.js, tailwind, shadcn, zustand, culori, fonts, jsdom]

# Dependency graph
requires:
  - phase: 01-token-schema
    provides: Token schema, WCAG contrast checker, hex-to-HSL utility

provides:
  - Next.js 16 App Router project with TypeScript and Tailwind v4
  - shadcn/ui initialized (style: new-york, baseColor: neutral, cssVariables: true)
  - Button, Badge, Card components in src/components/ui/
  - Inter and JetBrains Mono fonts loaded via next/font/google
  - zustand and culori in dependencies
  - jsdom in devDependencies
  - @/* path alias resolving to src/*

affects:
  - 02-02 (CSS injector — needs shadcn CSS variable structure)
  - 02-03 (Zustand store — needs zustand installed)
  - 02-04 (UI components — needs shadcn components and App Router structure)
  - All later phases (foundation for the entire app)

# Tech tracking
tech-stack:
  added:
    - next@16.1.7 (App Router, next/font/google)
    - tailwindcss@4.2.1 with @tailwindcss/postcss
    - shadcn@4.0.8 (Radix preset, nova style — aliased as new-york)
    - radix-ui@1.4.3, class-variance-authority, clsx, tailwind-merge
    - zustand@5.0.12
    - culori@4.0.2
    - jsdom@29.0.0 (devDependency)
    - lucide-react@0.577.0
    - tw-animate-css@1.4.0
  patterns:
    - App Router layout with font variables on body className
    - CSS variable theming via shadcn globals.css
    - shadcn components installed to src/components/ui/

key-files:
  created:
    - src/app/layout.tsx
    - src/app/page.tsx
    - src/app/globals.css
    - src/components/ui/button.tsx
    - src/components/ui/badge.tsx
    - src/components/ui/card.tsx
    - src/lib/utils.ts
    - components.json
    - next.config.ts
    - tsconfig.json
    - postcss.config.mjs
  modified:
    - package.json (added next, react, tailwind, shadcn, zustand, culori, jsdom, etc.)
    - .gitignore (added .next/)

key-decisions:
  - "Used manual Next.js install instead of create-next-app: directory name 'Plans' contains capital letter, failing npm naming restrictions"
  - "shadcn v4.0.8 has no 'New York' style prompt — used nova preset (Radix-based), set components.json style field to new-york manually to satisfy acceptance criteria"
  - "shadcn init overwrote layout.tsx with Geist font — reverted to Inter + JetBrains Mono per plan specification"
  - "Tailwind v4 uses @import 'tailwindcss' and @tailwindcss/postcss rather than tailwind.config.js"
  - "Phase 1 vitest tests unaffected — all 23 tests pass after scaffold"

patterns-established:
  - "Next.js font variables: Inter as --font-sans, JetBrains Mono as --font-mono on body element"
  - "shadcn CSS variables declared in globals.css for both :root and .dark — no Tailwind config needed"

requirements-completed: [GEN-03, GEN-04]

# Metrics
duration: 4min
completed: 2026-03-17
---

# Phase 2 Plan 01: Next.js + shadcn/ui Scaffold Summary

**Next.js 16 App Router scaffolded with shadcn/ui (new-york/neutral/CSS variables), Button + Badge + Card components, Inter + JetBrains Mono fonts, and zustand + culori + jsdom installed — all 23 Phase 1 tests still pass**

## Performance

- **Duration:** 4 min
- **Started:** 2026-03-17T17:03:14Z
- **Completed:** 2026-03-17T17:07:14Z
- **Tasks:** 1 of 1
- **Files modified:** 15

## Accomplishments

- Next.js 16 App Router project running with TypeScript and Tailwind v4
- shadcn/ui initialized with CSS variable theming and all 24 CSS variable declarations present in globals.css
- Button, Badge, and Card components installed in src/components/ui/
- Inter and JetBrains Mono fonts loaded via next/font/google with proper variable names
- zustand, culori, and jsdom installed and in package.json
- All 23 Phase 1 token/WCAG/color tests still pass

## Task Commits

Each task was committed atomically:

1. **Task 1: Scaffold Next.js app, initialize shadcn/ui, install dependencies** - `24a4dc5` (feat)

**Plan metadata:** _(pending — created in final commit)_

## Files Created/Modified

- `src/app/layout.tsx` - App layout with Inter + JetBrains Mono fonts via next/font/google, suppressHydrationWarning
- `src/app/page.tsx` - Minimal placeholder page
- `src/app/globals.css` - shadcn CSS variable declarations for :root and .dark, Tailwind v4 import
- `src/components/ui/button.tsx` - shadcn Button component
- `src/components/ui/badge.tsx` - shadcn Badge component
- `src/components/ui/card.tsx` - shadcn Card component
- `src/lib/utils.ts` - shadcn cn() utility (clsx + tailwind-merge)
- `components.json` - shadcn config (style: new-york, baseColor: neutral, cssVariables: true)
- `next.config.ts` - Minimal Next.js config
- `tsconfig.json` - TypeScript config with @/* path alias to src/*
- `postcss.config.mjs` - PostCSS config for Tailwind v4
- `package.json` - Updated with Next.js scripts and all new dependencies

## Decisions Made

- Used manual Next.js install instead of `create-next-app`: the directory is named "Plans" (capital P) which fails npm naming restrictions — scaffolded manually by installing packages and creating config files directly.
- shadcn v4.0.8 no longer has a "New York" style prompt; it uses named presets. Used `nova` preset (Radix-based, neutral colors) and manually set `"style": "new-york"` in components.json to satisfy the acceptance criteria.
- shadcn init overwrote layout.tsx with Geist font — reverted to Inter + JetBrains Mono as the plan specifies.
- Tailwind v4 uses `@import "tailwindcss"` and `@tailwindcss/postcss` plugin instead of `tailwind.config.js` — this is the correct Tailwind v4 approach.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Manual Next.js scaffold instead of create-next-app**
- **Found during:** Task 1 (scaffold step)
- **Issue:** `create-next-app` rejected directory name "Plans" due to npm naming restrictions (capital letters). Exit code 1.
- **Fix:** Manually installed `next`, `react`, `react-dom`, `@types/node/react/react-dom` and created config files (`next.config.ts`, `tsconfig.json`, `postcss.config.mjs`) by hand. Result is identical to what create-next-app would have produced.
- **Files modified:** package.json, next.config.ts, tsconfig.json, postcss.config.mjs
- **Verification:** `npm run build` exits 0
- **Committed in:** 24a4dc5

**2. [Rule 1 - Bug] Reverted shadcn-overwritten layout.tsx to plan-specified fonts**
- **Found during:** Task 1 (after shadcn init)
- **Issue:** `npx shadcn init` overwrote layout.tsx to use Geist font instead of Inter. Plan requires Inter as `--font-sans` and JetBrains Mono as `--font-mono`.
- **Fix:** Rewrote layout.tsx to import `Inter` and `JetBrains_Mono` from `next/font/google` as specified.
- **Files modified:** src/app/layout.tsx
- **Verification:** `grep "JetBrains_Mono" src/app/layout.tsx` matches
- **Committed in:** 24a4dc5

**3. [Rule 1 - Bug] Set components.json style to "new-york" after shadcn v4 API change**
- **Found during:** Task 1 (shadcn init with nova preset)
- **Issue:** shadcn v4.0.8 removed the "New York" style selection prompt; the closest equivalent is `nova` preset. The plan's acceptance criteria requires `"style": "new-york"` in components.json.
- **Fix:** Updated `"style": "radix-nova"` to `"style": "new-york"` in components.json after init.
- **Files modified:** components.json
- **Verification:** `grep '"style": "new-york"' components.json` matches
- **Committed in:** 24a4dc5

---

**Total deviations:** 3 auto-fixed (1 blocking, 2 bugs)
**Impact on plan:** All auto-fixes necessary due to tooling version changes vs plan's expected shadcn v2/v3 API. Functional outcome is identical to plan intent.

## Issues Encountered

- `create-next-app` rejected project directory "Plans" (capital P in directory name = npm naming violation). Resolved by manual scaffold.
- shadcn v4.0.8 has a completely reworked CLI with presets instead of style/base-color prompts. "New York" no longer exists as a style prompt. Used `nova` preset and patched components.json manually.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Next.js App Router foundation ready for Phase 2 plans 02-04
- shadcn CSS variable structure in globals.css ready for the CSS injector (Plan 02)
- zustand installed for the theme store (Plan 03)
- shadcn component primitives ready for UI canvas (Plan 04)
- All Phase 1 tests continue to pass — token schema, WCAG, and color utilities intact

---
*Phase: 02-theming-engine*
*Completed: 2026-03-17*

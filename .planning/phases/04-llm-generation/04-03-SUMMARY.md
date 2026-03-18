---
phase: 04-llm-generation
plan: 03
subsystem: ui
tags: [react, nextjs, shadcn, zustand, lucide-react, tailwind]

# Dependency graph
requires:
  - phase: 04-02
    provides: POST /api/generate route, setGeneratedTheme/generatedNarrative in theme store
  - phase: 03-preview-canvases
    provides: ThemeBrowser layout patterns, SwatchCard component, CanvasTabs
provides:
  - PromptPanel component with prompt input, image attachment, generate action, narrative display, error display
  - Generated swatch prepended to swatch strip in ThemeBrowser when generatedTheme exists
  - Complete end-to-end user flow: type prompt -> click Generate -> theme applied + narrative shown
affects: [05-export-download, 06-polish]

# Tech tracking
tech-stack:
  added: [shadcn Textarea component]
  patterns:
    - PromptPanel reads generatedNarrative from store to display narrative without prop drilling
    - Generated swatch uses inline onSelect calling setGeneratedTheme (not setPreset) to reapply generated theme
    - FileReader.readAsDataURL for base64 image encoding client-side before sending to API

key-files:
  created:
    - src/components/theme-browser/PromptPanel.tsx
    - src/components/ui/textarea.tsx
  modified:
    - src/components/theme-browser/ThemeBrowser.tsx

key-decisions:
  - "PromptPanel displays generatedNarrative directly from useThemeStore — no prop needed from ThemeBrowser"
  - "Generated swatch onSelect calls setGeneratedTheme(generatedTheme, generatedNarrative ?? '') to reapply without re-fetching"
  - "Installed shadcn Textarea (not native textarea) for consistent shadcn styling with border-input, ring, and focus states"
  - "Light/Dark toggle margin reduced from mt-12 to mt-6 since PromptPanel provides mb-8 bottom spacing"

patterns-established:
  - "Pattern 1: Client-side base64 encoding via FileReader.readAsDataURL before POST to /api/generate"
  - "Pattern 2: File size guard (3 MB) is synchronous in handleFileSelect before any async work"
  - "Pattern 3: isGenerating local state gates both button disabled state and duplicate submit prevention"

requirements-completed: [GEN-01, GEN-02, GEN-05]

# Metrics
duration: 8min
completed: 2026-03-18
---

# Phase 4 Plan 03: PromptPanel UI and Generated Swatch Summary

**PromptPanel component with text prompt, image drag-and-drop, generation spinner, Theme Narrative display, and Generated swatch prepended to ThemeBrowser swatch strip**

## Performance

- **Duration:** ~8 min
- **Started:** 2026-03-18T01:20:00Z
- **Completed:** 2026-03-18T01:28:00Z
- **Tasks:** 2
- **Files modified:** 3 (created 2, modified 1)

## Accomplishments
- Created PromptPanel with full prompt input, image attachment (click and drag-drop), 3 MB size guard, generate button with loading spinner, Theme Narrative conditional section, and inline API error display
- Installed shadcn Textarea component for consistent form styling
- Updated ThemeBrowser to render PromptPanel above the Light/Dark toggle, updated subtitle copy, and prepended Generated SwatchCard to the swatch strip
- All 55 vitest tests pass with no regressions

## Task Commits

Each task was committed atomically:

1. **Task 1: Create PromptPanel component** - `6ef851c` (feat)
2. **Task 2: Wire PromptPanel into ThemeBrowser and add Generated swatch** - `cea4873` (feat)

## Files Created/Modified
- `src/components/theme-browser/PromptPanel.tsx` - Text prompt, image attachment drop zone, generate action, narrative display, error display
- `src/components/ui/textarea.tsx` - shadcn Textarea component (installed via npx shadcn@latest add textarea)
- `src/components/theme-browser/ThemeBrowser.tsx` - Imports PromptPanel, renders above toggle, adds Generated swatch to strip, updates subtitle

## Decisions Made
- PromptPanel reads `generatedNarrative` directly from `useThemeStore` — no prop passing needed since narrative is global theme state
- Generated swatch `onSelect` calls `setGeneratedTheme(generatedTheme, generatedNarrative ?? "")` directly to reapply the already-generated theme without a new API call
- Shadcn Textarea used for consistent styling rather than native `<textarea>` — provides border-input, ring focus states matching other shadcn form elements
- Light/Dark toggle margin changed from `mt-12` to `mt-6` to compensate for PromptPanel's `mb-8` spacing

## Deviations from Plan

None — plan executed exactly as written. Shadcn Textarea was not pre-installed but the plan explicitly included the install step.

## Issues Encountered
None. TypeScript reports 5 pre-existing errors in test files (injector.test.ts, wcag.test.ts) related to missing sidebar CSS variable properties — these are pre-existing and not caused by this plan's changes. No errors in PromptPanel.tsx or ThemeBrowser.tsx.

## User Setup Required
None - no external service configuration required beyond the ANTHROPIC_API_KEY already needed for Phase 4 Plan 02.

## Next Phase Readiness
- Complete end-to-end LLM generation UI is now functional: user types prompt, optionally attaches image, clicks Generate, spinner shows, theme applies, narrative appears, Generated swatch appears in strip
- Phase 4 (LLM Generation) is now complete — all GEN requirements satisfied
- Phase 5 (Export/Download) can proceed — ThemeBrowser and store provide the generatedTheme state needed for export

---
*Phase: 04-llm-generation*
*Completed: 2026-03-18*

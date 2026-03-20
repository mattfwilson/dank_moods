# Phase 5: Persistence, Export, and UX - Context

**Gathered:** 2026-03-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Save/restore named themes, auto-log a generation history timeline, export tokens in three formats (CSS vars, Tailwind config, Style Dictionary JSON), share a theme via URL, and add a spacebar regeneration shortcut — all client-side, no backend.

Deployment is Phase 6.

</domain>

<decisions>
## Implementation Decisions

### Saved themes — layout
- Saved themes live in a **panel below the CanvasTabs area** (not integrated into the swatch strip, not a drawer)
- Two distinct sections stacked vertically:
  1. **Saved Themes** — intentionally named themes the user explicitly saved
  2. **History** — auto-logged past generations, displayed with color swatch + timestamp per entry
- History is a separate section below Saved Themes (not a tab-based combined panel)

### Save trigger
- A **"Save theme" button** lives near the PromptPanel (below the narrative text, consistent with the prompt flow)
- Clicking it reveals an **inline name input field** below the button — user types a name and presses Enter or a confirm button to save
- No modal — inline only

### History
- All LLM generations are auto-logged to history (no user action required)
- Each history entry shows: a color swatch (primary/background/accent) + timestamp
- Clicking any entry restores that theme to the preview canvases
- History persists in localStorage across sessions

### Export interface
- Export actions live on **each theme card** (saved themes, history entries, and the Generated swatch)
- Each card has an expand/popover showing three export actions:
  - **CSS vars**: copy to clipboard (⎘)
  - **Tailwind config** (`tailwind.config.js`): download file (↓)
  - **Style Dictionary JSON** (`tokens.json`): download file (↓)
- Share button is also in this same card popover: `[CSS ⎘] [Tailwind ↓] [JSON ↓] [Share 🔗]`
- Export is available on saved themes, history entries, and the generated swatch — not on preset swatches

### URL sharing
- Share copies the URL to clipboard with `?theme=<base64-encoded ThemeTokens JSON>` appended
- Encoding: `JSON.stringify(tokens)` → base64 → query param `theme`
- On page load: if `?theme=` param is present, decode and apply the token set (no LLM call needed)
- No theme name is encoded in the URL — just the token set

### Spacebar shortcut (UX-01)
- Spacebar triggers regeneration when `document.activeElement` is not an `<input>`, `<textarea>`, or `[contenteditable]`
- This means spacebar is suppressed when:
  - User is typing in the prompt text input
  - User is focused on a button (spacebar activates the button instead)
- Spacebar is a **no-op** if:
  - The prompt input is empty AND no generated theme exists in the store
- If a prompt exists or a generated theme exists in the store → spacebar triggers a new generation

### Claude's Discretion
- Exact card popover UI component (shadcn Popover vs hover reveal vs always-visible actions)
- localStorage schema for saved themes and history (key names, serialization format)
- Maximum history entries retained (e.g., 50 most recent)
- Visual treatment of the Saved Themes and History sections (headers, spacing, scroll behavior if many entries)
- How to handle `?theme=` URL params that are malformed or fail schema validation (silent fallback to default)
- File naming for downloads (e.g., `moodboard-tailwind.config.js` or `theme-tailwind.config.js`)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` — MGT-01 (save theme), MGT-02 (restore saved theme), MGT-03 (history timeline), EXP-01 (CSS vars), EXP-02 (Tailwind config), EXP-03 (Style Dictionary JSON), UX-01 (spacebar), UX-02 (URL sharing)

### Token schema (for export serialization)
- `src/lib/tokens/schema.ts` — `ThemeTokens` type and `themeTokensSchema` — the structure that gets serialized for URL encoding and exported
- `src/lib/tokens/index.ts` — Public API barrel

### Theming engine (for restore path)
- `src/lib/injector.ts` — `applyTheme(tokens, mode)` — called when restoring a saved theme, history entry, or URL-decoded theme
- `src/store/theme-store.ts` — Current store shape with `generatedTheme`, `generatedNarrative`, `setGeneratedTheme`; Phase 5 adds saved theme and history management

### Prior phase context
- `.planning/phases/02-theming-engine/02-CONTEXT.md` — localStorage persistence pattern (manual, no Zustand persist middleware — avoids SSR hydration mismatch)
- `.planning/phases/04-llm-generation/04-CONTEXT.md` — `generatedTheme` / `generatedNarrative` store fields Phase 5 reads; PromptPanel layout context for where "Save theme" button is placed

No external ADRs or design docs — requirements are fully captured in decisions above and REQUIREMENTS.md.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/store/theme-store.ts` — Extend with: `savedThemes`, `history`, `saveTheme`, `deleteTheme`, `loadHistory`, `addToHistory` (or equivalent)
- `src/lib/injector.ts` — `applyTheme(tokens, mode)` — reused directly for restore-from-save, restore-from-history, and URL-decode restore paths
- `src/lib/tokens/schema.ts` — `themeTokensSchema.parse()` — used to validate URL-decoded token JSON before applying
- `src/components/theme-browser/PromptPanel.tsx` — Integration surface for "Save theme" button (add below narrative text area)
- `src/components/theme-browser/ThemeBrowser.tsx` — Bottom of the component is where the Saved Themes + History panel sections are added (below `<CanvasTabs />`)
- `src/components/ui/button.tsx` — Available for export/copy/download actions
- shadcn `Popover` component — Candidate for per-card export/share actions popover

### Established Patterns
- No Zustand persist middleware — manual `localStorage.setItem` / `localStorage.getItem` in store actions (avoids SSR hydration mismatch; Phase 2 pattern)
- `"use client"` required for any component reading Zustand store or using React state
- API routes live in `src/app/api/` — Phase 5 does not need a new API route (all client-side)
- ESM module type in `package.json` — all imports use ES module syntax

### Integration Points
- `ThemeBrowser.tsx` — Add Saved Themes + History panel sections below `<CanvasTabs />`
- `PromptPanel.tsx` — Add "Save theme" button + inline name input below the narrative paragraph
- `theme-store.ts` — Extend with saved themes and history state; spacebar event listener likely lives in a `useEffect` in `ThemeBrowser` or a dedicated hook
- `page.tsx` / `layout.tsx` — URL `?theme=` param decoded on initial load; likely in a client component that runs `useSearchParams`

</code_context>

<specifics>
## Specific Ideas

No specific references — open to standard approaches.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 05-persistence-export-and-ux*
*Context gathered: 2026-03-20*

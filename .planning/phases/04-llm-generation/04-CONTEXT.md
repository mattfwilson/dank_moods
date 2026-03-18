# Phase 4: LLM Generation - Context

**Gathered:** 2026-03-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Wire up text + image prompting, the Vercel API route, and theme generation via LLM. A user types a mood description (and optionally attaches a reference image), submits, and receives a fully validated ThemeTokens object applied live to the preview canvases with a narrative explanation. Saving, history, and export are Phase 5. Deployment is Phase 6.

</domain>

<decisions>
## Implementation Decisions

### Prompt UI placement & layout
- Prompt input section lives **above the swatch strip** at the top of the page — top-down flow: prompt → swatches → tabs → canvas
- The prompt input is **always visible** (persistent, not collapsible) — this is a personal tool where generation is the core action
- Layout within the prompt section: text input + Generate button on one row, image attachment zone below it
- After generation, the narrative paragraph (GEN-05) appears **inline below the prompt input** and stays visible while browsing the canvases

### Image attachment UX
- Click to browse file picker **and** drag-and-drop onto the attachment zone are both supported
- Once an image is attached, show a **thumbnail preview** with an X button to remove it
- Image is passed to the LLM as base64 data alongside the text prompt

### Generated theme swatch
- A **"Generated" swatch** appears at the **start of the swatch strip** when a theme has been generated
- It is replaced (not accumulated) on each new generation — one generated swatch slot only
- Clicking it reapplies the generated theme (reads from `generatedTheme` in the store)
- When no generated theme exists, the swatch strip shows only the 6 presets (existing behavior)

### Generation progress
- API route is a **standard POST** returning complete theme JSON atomically — no streaming
- While generating: **spinner on the Generate button** (button disabled). Canvas stays on current theme until generation completes, then the new theme is applied atomically.
- No canvas skeleton, no partial token preview

### LLM selection
- Use **Claude** (claude-sonnet-4-5 or the latest available claude-sonnet tier at implementation time)
- Multimodal: text prompt + optional base64 image in the same API call
- JSON output mode / structured output to get a valid ThemeTokens object directly
- API key stored as a Vercel environment variable

### Error handling — invalid LLM output
- If the LLM returns a theme that fails `themeTokensSchema` validation or WCAG soft-warn check:
  1. **Retry once silently** (second call to the LLM with the same prompt)
  2. If second attempt also fails: **apply the nearest preset by primary color hue** (compare generated primary hex hue to each preset's primary hue, apply smallest hue distance)
- The user sees the fallback result applied — **no error state shown** for invalid output (matches ROADMAP success criteria 4)

### Error handling — API/network failure
- If the API route itself fails (network error, timeout, 5xx, invalid API key):
  - Show a **brief inline error message** below the prompt input (e.g., "Generation unavailable — check your connection or API key")
  - **Leave the current theme unchanged** — do not apply a fallback preset
  - No retry for connectivity failures (only retry for invalid output)

### Zustand store extension
- Store gains three new fields:
  - `generatedTheme: ThemeTokens | null` — the most recently generated token set
  - `generatedNarrative: string | null` — the narrative text (GEN-05) for the generated theme
  - `setGeneratedTheme(tokens: ThemeTokens, narrative: string) => void` — sets both fields and calls `applyTheme(tokens, activeMode)`, sets `activePreset` to the sentinel `'generated'`
- When a user clicks a preset swatch after generating: `activePreset` switches back to the preset name, but `generatedTheme` and `generatedNarrative` **remain in the store** (deactivated, not cleared) — the "Generated" swatch stays visible and re-selectable
- Phase 5 will read `generatedTheme` and `generatedNarrative` from the store to implement save/history

### Claude's Discretion
- Exact system prompt and user message structure for the LLM API call
- How to handle the case where LLM returns valid tokens but WCAG soft-warn fires (warn vs. apply)
- Exact error copy strings
- Styling details of the PromptPanel component (spacing, input size, button variant)
- TypeScript structure of the API route request/response body

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` — GEN-01 (text prompt generation), GEN-02 (image attachment), GEN-05 (narrative paragraph)

### Token schema and validation
- `src/lib/tokens/schema.ts` — `themeTokensSchema` (Zod validator for LLM output), `ThemeTokens` type, exact shadcn CSS variable names
- `src/lib/tokens/index.ts` — Public API: `themeTokensSchema`, `checkContrast`, `hexToHslChannels`
- `src/lib/tokens/wcag.ts` — `checkContrast` — soft-warn; Phase 4 retry/fallback logic is the caller's responsibility

### Theming engine (injection path)
- `src/lib/injector.ts` — `applyTheme(tokens: ThemeTokens, mode: 'light' | 'dark')` — direct call path for applying the generated theme
- `.planning/phases/02-theming-engine/02-CONTEXT.md` — CSS injection approach, localStorage persistence pattern, FOUC prevention

### Current Zustand store (to extend)
- `src/store/theme-store.ts` — Current store shape: `activePreset`, `activeMode`, `setPreset`, `setMode`. Phase 4 adds `generatedTheme`, `generatedNarrative`, `setGeneratedTheme`.

### Preset library (for fallback logic)
- `src/lib/themes/presets.ts` — The 6 preset ThemeTokens objects; fallback selects nearest by primary color hue
- `src/lib/themes/registry.ts` — `PRESETS` registry (string key → ThemeTokens)

### Prior phase context
- `.planning/phases/03-preview-canvases/03-CONTEXT.md` — ThemeBrowser is the integration surface; PromptPanel will be inserted above the swatch strip

No external ADRs or design docs — requirements are fully captured in decisions above and REQUIREMENTS.md.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/injector.ts` — `applyTheme(tokens, mode)` is the direct injection path for generated themes; no changes needed
- `src/lib/tokens/schema.ts` — `themeTokensSchema` validates LLM JSON output before applying; `ThemeTokens` type drives the API route response shape
- `src/lib/tokens/wcag.ts` — `checkContrast` for post-generation validation
- `src/lib/themes/registry.ts` — `PRESETS` map used in fallback hue-distance calculation
- `src/store/theme-store.ts` — Existing store to extend with `generatedTheme` + `generatedNarrative`
- `src/components/ui/button.tsx`, `badge.tsx` — Available for PromptPanel UI
- `src/components/theme-browser/ThemeBrowser.tsx` — The integration surface; PromptPanel added as sibling above SwatchStrip/SwatchCard section

### Established Patterns
- `"use client"` directive required for any component that reads from the Zustand store or uses React state (PromptPanel needs this)
- Zustand store is the single source of truth for active theme state; components call `applyTheme()` via store actions, not directly
- API routes live in `src/app/api/` (Next.js App Router convention); no such directory exists yet — Phase 4 creates it
- Environment variables for secrets go in `.env.local` (local) and Vercel project settings (production)
- ESM module type in `package.json` — all source files use ES module imports

### Integration Points
- `ThemeBrowser.tsx` — PromptPanel component inserted above the existing swatch strip section
- `theme-store.ts` — Extended with generated theme fields; `SwatchCard` component may need a variant for the "Generated" swatch
- `app/api/generate/route.ts` — New file; POST handler that calls Claude API and returns ThemeTokens + narrative JSON
- Phase 5 (Persistence) reads `generatedTheme` and `generatedNarrative` from the store to implement save-to-library

</code_context>

<specifics>
## Specific Ideas

No specific requirements — open to standard approaches.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 04-llm-generation*
*Context gathered: 2026-03-18*

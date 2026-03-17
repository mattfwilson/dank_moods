# Phase 2: Theming Engine - Context

**Gathered:** 2026-03-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Build the CSS injector, Zustand store, preset theme library, and offline fallback. This phase makes the app usable with no LLM and no backend — pick a preset, see it applied instantly. The preview canvases (Phase 3), LLM generation (Phase 4), and persistence of custom themes (Phase 5) are all out of scope here.

</domain>

<decisions>
## Implementation Decisions

### App framework & scaffold
- **Framework:** Next.js App Router (natural Vercel fit; API routes in `app/api/` needed for Phase 4 LLM work)
- **Minimum scaffold only:** `layout.tsx` + bare `page.tsx` (theme browser) — no full app shell, no sidebar/nav, no canvas regions yet
- **shadcn/ui initialized in Phase 2:** `npx shadcn@latest init` runs here; install a few components (Button, Card) so the CSS injector has real variables to target and the theme browser can use real components

### Preset theme catalog
- **6 curated presets:** Claude designs them — aesthetically diverse, covering light/dark moods, warm/cool palettes, minimal/rich styles
- **Each preset includes both light AND dark color sets** (as ThemeTokens schema requires)
- **Color-primary presets:** Each preset is differentiated by its color palette (light + dark). All 6 share the same typography, shape, and motion defaults — no per-preset variation on non-color tokens
- Suggested names/vibes (Claude's call on final token values): Slate (neutral professional dark), Ember (warm amber/terracotta), Frost (clean cool-white minimal), Midnight (deep navy + neon accent), Forest (earthy greens), Rose (soft pink/blush editorial)

### Theme browser UI (Phase 2 page)
- **Layout:** Full-page centered view — heading ("Moodboard Studio") + horizontal swatch strip + small live component preview area below
- **Swatch cards:** Horizontal strip of cards; each card shows 3 color blocks (primary, background, accent) stacked vertically + preset name label below
- **Interaction:** Clicking a swatch applies the theme instantly (Zustand store update → CSS injection). Active swatch has a visible ring/highlight
- **Live preview area:** Small section below the swatches showing a few real shadcn components (Button, Badge, Card) reacting to the active theme — proof the CSS injection is working

### CSS injection & Zustand store
- **Injection mechanism:** A `applyTheme(tokens: ThemeTokens)` function that converts hex colors to HSL channels (using `hexToHslChannels` from Phase 1) and writes all 22 shadcn CSS variables to `:root` for the active mode
- **Zustand store shape:** `{ activePreset: string, activeMode: 'light' | 'dark', setPreset: (name: string) => void }` — minimal; full token persistence is Phase 5

### Persistence & FOUC prevention
- **What's stored:** `localStorage.activeTheme` — just the preset name string (e.g., `'ember'`). On load, look up preset by name and re-apply.
- **FOUC prevention:** Inline synchronous `<script>` in `layout.tsx` `<head>` reads `localStorage.activeTheme`, looks up the preset from an embedded presets map, and calls `applyTheme()` before the browser paints — zero flash
- **Default preset:** Slate (neutral dark) — used when nothing is saved in localStorage

### Claude's Discretion
- Exact color token values for each of the 6 presets (just follow the name/vibe intent)
- Zustand store file structure and co-location
- shadcn/ui component configuration details (base color, CSS variables mode)
- TypeScript types for the preset registry

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Token schema (Phase 1 output)
- `src/lib/tokens/index.ts` — Public API: `ThemeTokens`, `themeTokensSchema`, `hexToHslChannels`, `checkContrast` — Phase 2 CSS injector imports from here
- `src/lib/tokens/schema.ts` — Full `ThemeTokens` shape, exact shadcn CSS variable names (22 per mode), hex storage format

### Requirements
- `.planning/REQUIREMENTS.md` — GEN-03 (preset theme library), GEN-04 (offline fallback)

### Phase 1 context (decisions that carry forward)
- `.planning/phases/01-token-schema/01-CONTEXT.md` — Color naming model (exact shadcn variable names), hex-to-HSL-channel conversion at injection time, WCAG as soft-warn

No external ADRs or design docs — requirements are fully captured in decisions above and REQUIREMENTS.md.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/tokens/index.ts` — barrel export; Phase 2 imports `ThemeTokens`, `hexToHslChannels`, `checkContrast` from here
- `src/lib/tokens/schema.ts` — `ShadcnColorSet` type defines the exact 22-variable CSS surface the CSS injector writes to `:root`
- `src/lib/tokens/color.ts` — `hexToHslChannels` converts hex → shadcn's HSL channel format — the injector uses this directly

### Established Patterns
- Zod schema (`themeTokensSchema`) is the validation gate — presets should be defined as plain objects that satisfy `ThemeTokens` and can be runtime-validated
- ESM module type set in `package.json` — all new source files should use ES module imports

### Integration Points
- Phase 3 (Preview Canvases) will import the Zustand store's `activePreset`/`setPreset` to connect theme switching to canvas rendering
- Phase 4 (LLM Generation) will call the CSS injector directly with an LLM-generated `ThemeTokens` object
- Phase 5 (Persistence) will extend the localStorage strategy to store full token sets for custom/LLM-generated themes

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

*Phase: 02-theming-engine*
*Context gathered: 2026-03-17*

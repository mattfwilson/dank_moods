# Phase 8: Preset Typography Personalization - Context

**Gathered:** 2026-03-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Update all 6 preset objects in `src/lib/themes/presets.ts` with distinct Google Fonts pairings matched to each preset's visual aesthetic. Replace the `SHARED` spread with a reduced `SHARED_BASE` that excludes the 5 typography fields. No injector changes. No UI changes. No font loading. Typography values set in data only — rendering happens in Phase 9.

</domain>

<decisions>
## Implementation Decisions

### Font Selection
- **D-01:** Claude selects aesthetically appropriate Google Fonts for all 6 presets — no user-specified constraints beyond "match the aesthetic." Font names must be real names from the Google Fonts catalog.
- **D-02:** Canonical font pairings (heading / body / headingFontWeight / headingFontStyle):
  - `slate` — `DM Sans` / `Inter` / 600 / normal — clean geometric sans, professional tech
  - `ember` — `Fraunces` / `Nunito` / 700 / normal — organic warmth, artisanal craft
  - `frost` — `Plus Jakarta Sans` / `Inter` / 300 / normal — airy minimal, Scandinavian lightness
  - `midnight` — `Space Grotesk` / `Sora` / 800 / normal — geometric techy, high-impact dark UI
  - `forest` — `Lora` / `Source Sans 3` / 600 / normal — warm editorial serif, earthy calm
  - `rose` — `Playfair Display` / `Raleway` / 700 / italic — editorial luxury, fashion blush
- **D-03:** All presets use `bodyFontWeight: 400` (above the min(300) WCAG floor).

### SHARED Decomposition
- **D-04:** `SHARED` constant is renamed to `SHARED_BASE` and stripped of the 5 typography fields (`headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, `headingFontStyle`). Shape, motion, and legacy font fields (`fontFamilySans`, `fontFamilyMono`, `fontSizeBase`, `fontSizeSm`, `fontSizeLg`, `fontSizeXl`, `fontWeight`, `fontWeightBold`, `lineHeight`) remain in `SHARED_BASE`.
- **D-05:** Each preset spreads `SHARED_BASE` then overrides `typography` with a merged object: `...SHARED_BASE.typography` plus the 5 new per-preset fields. Pattern:
  ```ts
  export const slate: ThemeTokens = {
    ...SHARED_BASE,
    typography: {
      ...SHARED_BASE.typography,
      headingFontFamily: "DM Sans",
      bodyFontFamily:    "Inter",
      headingFontWeight: 600,
      bodyFontWeight:    400,
      headingFontStyle:  "normal",
    },
    colors: { ... },
  };
  ```

### Weight and Style Variation
- **D-06:** `headingFontWeight` varies per preset to reflect aesthetic weight (see D-02). Range used: 300–800.
- **D-07:** `headingFontStyle` is `"italic"` only for `rose` (editorial/fashion). All other presets use `"normal"`. `rose` uses `Playfair Display` which is on the TYPO-06 expressive italic list.

### Legacy fontFamilySans
- **D-08:** `fontFamilySans` stays `"Inter, system-ui, sans-serif"` in `SHARED_BASE` unchanged. Phase 9 handles CSS variable wiring for the new font families — updating it in this phase would create a mismatch with what the injector currently reads.

### Test Approach
- **D-09:** Tests in `src/__tests__/themes/presets.test.ts` must verify: (1) no two presets share the same `headingFontFamily`/`bodyFontFamily` pairing; (2) all 6 presets have distinct `headingFontFamily` values; (3) all font family values are non-empty strings; (4) `bodyFontWeight >= 300` for all presets; (5) `rose.typography.headingFontStyle === "italic"`.

### Claude's Discretion
- Exact test assertion style (individual field asserts vs object snapshot) — follow existing `presets.test.ts` pattern
- Whether to add a brief comment above each preset summarizing the font personality

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Source Files
- `src/lib/themes/presets.ts` — The file being modified. All 6 presets defined here; `SHARED` to be renamed `SHARED_BASE` with typography fields stripped.
- `src/lib/tokens/schema.ts` — Zod schema defining all 5 new typography fields with their constraints (headingFontWeight: int min 100 max 900; bodyFontWeight: int min 300 max 900).
- `src/__tests__/themes/presets.test.ts` — Existing preset tests; must continue passing after change.

### Requirements
- `.planning/REQUIREMENTS.md` §TYPO-09 — The single requirement this phase satisfies: all 6 presets updated with real Google Fonts names.
- `.planning/REQUIREMENTS.md` §TYPO-06 — Italic headings only for fonts with expressive italic designs: Playfair Display, Cormorant Garamond, Lora, Fraunces. Rose uses Playfair Display.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `SHARED` constant (`presets.ts:3`) — Existing non-color token object to rename → `SHARED_BASE` and strip the 5 typography fields
- `ThemeTokens` type (from `@/lib/tokens`) — Governs shape; each preset must satisfy it fully after spread

### Established Patterns
- Phase 2 established the `...SHARED` spread pattern — this phase evolves it to `...SHARED_BASE` with a per-preset typography override block
- Preset test file (`src/__tests__/themes/presets.test.ts`) — existing tests validate schema compliance; new tests extend this file

### Integration Points
- `src/lib/themes/registry.ts` — imports all 6 preset exports by name; no changes needed (exports unchanged)
- Phase 9 (Injector Enhancement) reads `headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, `headingFontStyle` to construct Google Fonts URLs — data must be correct here first

</code_context>

<specifics>
## Specific Ideas

- `rose` preset intentionally uses `headingFontStyle: "italic"` to preview the editorial italic pattern that Phase 10 will generate via LLM — aligns the preset library with what the LLM will later produce for fashion/editorial aesthetics
- Font weights reflect aesthetic intent derived from Phase 10 spec: frost=300 (airy), midnight=800 (bold impact), others in 600–700 range

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 08-preset-typography-personalization*
*Context gathered: 2026-03-27*

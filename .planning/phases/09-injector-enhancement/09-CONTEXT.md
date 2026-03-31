# Phase 9: Injector Enhancement - Context

**Gathered:** 2026-03-31
**Status:** Ready for planning

<domain>
## Phase Boundary

Extend `applyTheme()` in `src/lib/injector.ts` to:
1. Load heading and body Google Fonts dynamically via `<link>` injection using `headingFontFamily` and `bodyFontFamily` from the theme tokens
2. Set 4 new CSS variables on the document: `--font-display`, `--font-serif`, `--font-weight-heading`, `--font-weight-body`
3. Handle the italic axis URL format when `headingFontStyle` is `"italic"`
4. Normalize font family names to Title Case before URL construction

No UI changes. No globals.css changes (Phase 10). No layout.tsx changes. Injector + tests only.

</domain>

<decisions>
## Implementation Decisions

### CSS Variable Mapping
- **D-01:** `headingFontFamily` → `--font-display` (heading/display role, consistent with layout.tsx's existing `--font-display` = Urbanist pattern)
- **D-02:** `bodyFontFamily` → `--font-serif` (body readable font role)
- **D-03:** `headingFontWeight` → `--font-weight-heading`
- **D-04:** `bodyFontWeight` → `--font-weight-body`
- **D-05:** Variables are set on `document.body.style` via `setProperty()` — same pattern as existing `--font-sans` / `--font-mono` writes in the current injector

### Google Fonts URL Construction
- **D-06:** Normal weight (headingFontStyle ≠ "italic"): use plain weight-only format
  - URL: `https://fonts.googleapis.com/css2?family={Name}:wght@{weight}&display=swap`
  - Example: `https://fonts.googleapis.com/css2?family=DM+Sans:wght@600&display=swap`
- **D-07:** Italic (headingFontStyle === "italic"): load combined roman + italic in one link tag
  - URL: `https://fonts.googleapis.com/css2?family={Name}:ital,wght@0,{weight};1,{weight}&display=swap`
  - Example: `https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&display=swap`
  - Rationale: both axes preloaded so switching between italic/roman presets doesn't trigger a refetch
- **D-08:** Body font always uses plain weight-only format (body fonts are never italic in any preset)
- **D-09:** Each font gets its own `<link>` tag identified by a stable `id` attribute (e.g., `dm-font-heading`, `dm-font-body`) — reuse and update the `href` if the tag already exists (existing `loadGoogleFont` pattern)
- **D-10:** Load only the exact weight used by the theme — not a broad range. Exact single weight keeps the request minimal and satisfies the ROADMAP success criterion "only the weights used by that theme."

### Font Name Normalization
- **D-11:** Normalize font family names to Title Case before URL encoding — `"space grotesk"` → `"Space Grotesk"`. Split on spaces, capitalize first letter of each word, rejoin. Applied to both heading and body font names before URL construction.
- **D-12:** Strip comma-separated fallbacks before normalization — take only the first family name (e.g., `"Inter, sans-serif"` → `"Inter"`). Existing `loadGoogleFont` already does this; keep the pattern.

### layout.tsx Static Fonts
- **D-13:** `layout.tsx` unchanged in Phase 9. Urbanist remains the static `--font-display` fallback loaded at build time via `next/font`. The injector's `body.style.setProperty()` overrides it on hydration (inline style > class-level variable). The single font switch on hydration is acceptable.

### Existing `fontFamilySans` / `fontFamilyMono` Handling
- **D-14:** Existing handling of `fontFamilySans` and `fontFamilyMono` (loads `dm-font-sans`, `dm-font-mono`, sets `--font-sans`, `--font-mono`) is preserved unchanged. Phase 9 adds the 4 new fields alongside it.

### Test Approach
- **D-15:** Existing injector tests use `@vitest-environment jsdom`. Phase 9 extends the same test file.
- **D-16:** Test 1 currently asserts `setProperty` is called exactly 24 times (dark mode). After Phase 9 adds 4 new CSS variable writes, this count increases to 28. The test must be updated to the new expected count.
- **D-17:** New tests should cover: (a) heading link tag injected with correct URL for normal weight; (b) body link tag injected with correct URL; (c) italic heading URL uses `ital,wght@0,N;1,N` format; (d) font name normalization (lowercase input produces Title Case URL); (e) `--font-display`, `--font-serif`, `--font-weight-heading`, `--font-weight-body` are set on the document.

### Claude's Discretion
- Exact test assertion style for link tag `href` values — use `document.getElementById('dm-font-heading').href` pattern or spy on `document.createElement`
- Whether to extract a `titleCase()` helper or inline the normalization logic in `loadGoogleFont`

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Source Files
- `src/lib/injector.ts` — The file being modified. Contains `applyTheme()`, `loadGoogleFont()`, and `applyShadcnColorSet()`. All changes go here.
- `src/__tests__/lib/injector.test.ts` — Existing injector tests; must be extended and updated (Test 1 count assertion changes from 24 to 28).
- `src/lib/tokens/schema.ts` — Zod schema defining all 5 typography fields with constraints.
- `src/lib/themes/presets.ts` — All 6 presets with their `headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, `headingFontStyle` values. Rose preset uses Playfair Display italic (the italic path).

### Requirements
- `.planning/REQUIREMENTS.md` §TYPO-07 — The single requirement this phase satisfies: dynamic Google Fonts loading via `<link>` injection when a theme is applied.

### Prior Phase Context
- `.planning/phases/08-preset-typography-personalization/08-CONTEXT.md` — D-08: `fontFamilySans` unchanged; Phase 9 handles new field wiring only.
- `.planning/phases/07-schema-extension/07-CONTEXT.md` — Field definitions and defaults for the 5 new typography fields.

### Google Fonts CSS2 API
- Normal: `https://fonts.googleapis.com/css2?family={Name}:wght@{weight}&display=swap`
- Italic combined: `https://fonts.googleapis.com/css2?family={Name}:ital,wght@0,{weight};1,{weight}&display=swap`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `loadGoogleFont(fontFamily, linkId, weights)` in `injector.ts:20` — Already handles link tag create/update by ID, strips first family from comma-separated list, skips generic keywords. Phase 9 extends this function to accept optional italic flag and use weight-specific format instead of a range string.
- `applyShadcnColorSet()` — Existing pattern for setting CSS vars on `document.documentElement.style`. New variables go on `document.body.style` (consistent with existing `--font-sans`/`--font-mono` writes).

### Established Patterns
- CSS variables for fonts set on `document.body.style` (not `documentElement`) — matching the existing `--font-sans` and `--font-mono` writes in `applyTheme()`
- Link tags identified by stable `id` attribute, `href` updated if already exists — prevents duplicate `<link>` tags on repeated `applyTheme()` calls
- vitest jsdom environment for injector tests; `vi.spyOn(document.documentElement.style, 'setProperty')` for counting calls

### Integration Points
- `applyTheme()` is called from `useThemeStore` in 4 places: `setPreset`, `setMode`, `setGeneratedTheme`, `restoreSavedTheme`, `restoreFromHistory`. All existing call sites pass full `ThemeTokens` — no call site changes needed since `headingFontFamily` etc. are already present on every token object (with defaults from Phase 7).
- `layout.tsx` uses `next/font` to set `--font-display` via CSS class on `<body>`. Injector's `body.style.setProperty()` overrides this on hydration. No changes to `layout.tsx`.

</code_context>

<specifics>
## Specific Ideas

- The rose preset (Playfair Display italic, weight 700) is the real-world test case for the italic URL path. Tests should use a fixture with `headingFontStyle: "italic"` to verify the `ital,wght@0,700;1,700` format.
- Title Case normalization is needed because LLM-generated themes (Phase 10) may output lowercase font names. Normalizing in the injector means Phase 10 doesn't need to worry about casing.

</specifics>

<deferred>
## Deferred Ideas

- FOUF (Flash of Unstyled Font) prevention on initial page load — Urbanist stays as the static fallback, so the one-time switch on hydration is acceptable. Full FOUF elimination (e.g., adding font names to the FOUC script in layout.tsx) is out of scope for Phase 9.
- globals.css `@theme inline` block for `--font-display` / `--font-serif` Tailwind variables — explicitly Phase 10 scope.
- Removing Urbanist from layout.tsx — deferred; keep it as fallback until Phase 10 evaluates globals.css changes holistically.

</deferred>

---

*Phase: 09-injector-enhancement*
*Context gathered: 2026-03-31*

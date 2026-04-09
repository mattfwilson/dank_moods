# Phase 10: LLM System Prompt and CSS Bridge - Context

**Gathered:** 2026-04-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Update the LLM system prompt to teach typography intelligence (font families, weights, italic style from aesthetic cues), wire the curated font allowlist for runtime fallback validation, and add `--font-display`/`--font-serif` to the `@theme inline` block in globals.css so Tailwind can resolve these as utility classes.

**Out of scope:** Changes to the token schema (Phase 7), injector behavior (Phase 9), or export output (Phase 11). This phase is purely: LLM prompt content + runtime allowlist + CSS variable bridge.

</domain>

<decisions>
## Implementation Decisions

### Font Allowlist (TYPO-04, TYPO-08)

- **D-01:** The curated font allowlist lives in a static JSON array checked into the repo at `src/lib/google-fonts-allowlist.json`. It is imported by both `route.ts` (system prompt construction) and the runtime validation logic. This is the single source of truth — no duplication between prompt and runtime.
- **D-02:** The allowlist covers ~30 fonts organized by aesthetic category. Exact font list should be derived from the fonts already present in the existing system prompt categories (Elegant/Editorial, Modern/Geometric, Bold/Display, Warm/Humanist, Futuristic/Tech, Playful/Soft, Dark/Moody) plus the mono fonts.
- **D-03:** Runtime validation at font application time (in `route.ts` or a utility it calls): if a font name returned by the LLM is not in the allowlist, silently substitute a per-category default. The fallback decision:
  - Heading font: if the requested font appears to be serif-category → `Playfair Display`; otherwise → `Inter`
  - Body font: if serif-category → `Lora`; otherwise → `Inter`
  - Claude has discretion on the exact category-detection heuristic (suffix match on ", serif" vs ", sans-serif" in the font stack string).

### System Prompt Restructure (TYPO-03, TYPO-04, TYPO-05, TYPO-06)

- **D-04:** The system prompt must be updated to teach the LLM about the 5 new typography fields added in Phase 7: `headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, `headingFontStyle`. The existing prompt only covers `fontFamilySans` and `fontFamilyMono` — this is the primary gap.
- **D-05:** `headingFontFamily` and `bodyFontFamily` values should be bare font family names only (e.g., `"Playfair Display"`) — NOT CSS font stacks with generic fallbacks. The injector already handles URL construction correctly; the prompt should not confuse this.
- **D-06:** `fontFamilySans` should continue to be populated as a CSS font stack (e.g., `"DM Sans, sans-serif"`) for backward compatibility with `--font-sans` CSS variable usage. It should be aligned with `bodyFontFamily` (same font, just formatted differently).
- **D-07:** Weight selection guidance — include a table in the system prompt:
  - "airy", "minimal", "editorial", "light" → headingFontWeight: 300–400, bodyFontWeight: 300–400
  - "default", "clean", "modern" → headingFontWeight: 600–700, bodyFontWeight: 400
  - "bold", "brutalist", "heavy", "industrial" → headingFontWeight: 800–900, bodyFontWeight: 400–500
  - Body weight is always constrained to 300–500 (schema enforces ≥300; prompt should not suggest higher)
- **D-08:** Italic heading guidance — `headingFontStyle: "italic"` should ONLY be used when:
  1. The aesthetic is editorial, romantic, fashion, or literary
  2. The chosen `headingFontFamily` is one of: Playfair Display, Cormorant Garamond, Lora, or Fraunces
  Otherwise `headingFontStyle` must be `"normal"`.

### CSS Variable Bridge — globals.css (Success Criterion 5)

- **D-09:** Add the following two entries to the `@theme inline` block in `src/app/globals.css`, immediately after the existing `--font-sans` entry:
  ```css
  --font-display: var(--font-display);
  --font-serif: var(--font-serif);
  ```
  This enables `font-display` and `font-serif` Tailwind utility classes to resolve via the CSS variable set by the injector.
- **D-10:** No change needed to the base `:root` or `.dark` blocks in globals.css — those only contain color tokens. The font CSS variables are set dynamically by `applyTheme()` in the injector.

### Claude's Discretion

- The exact category-detection heuristic for fallback (serif vs sans-serif) — Claude can detect based on whether the font name appears in the serif-category portion of the allowlist.
- How to structure the allowlist JSON (flat array vs category-keyed object) — Claude may choose either, as long as both runtime validation and prompt construction can use it.
- Whether the system prompt font list is injected dynamically from the JSON file or kept as a hardcoded string — dynamic injection is preferred (DRY) but only if it doesn't complicate the route handler.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Current Implementation
- `src/app/api/generate/route.ts` — Current SYSTEM_PROMPT and LLM call structure; primary file to modify
- `src/app/globals.css` — `@theme inline` block location; add `--font-display` and `--font-serif` here
- `src/lib/injector.ts` — Shows how font CSS variables are set at runtime (Phase 9 output); read to understand the naming contract

### Schema and Types
- `src/lib/tokens/schema.ts` — ThemeTokens schema with all 5 new typography fields from Phase 7; the LLM output schema must match these fields
- `.planning/phases/07-schema-extension/07-02-PLAN.md` — Defines the 5 new typography fields and their Zod defaults

### Requirements
- `.planning/REQUIREMENTS.md` §TYPO-03, TYPO-04, TYPO-05, TYPO-06, TYPO-08 — The 5 acceptance criteria this phase must satisfy

### Prior Phase Context
- `.planning/phases/09-injector-enhancement/09-CONTEXT.md` — CSS variable names and injector contract
- `.planning/STATE.md` §Accumulated Context [Phase 9] — Documents the CSS variable naming decision and italic URL format

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `route.ts` SYSTEM_PROMPT constant: Existing font category lists can be reused/reorganized for the new prompt structure
- `generateOutputSchema` in `route.ts`: Already includes new typography fields via `themeTokensSchema.extend()` — schema is ready, only prompt content needs updating
- `src/lib/injector.ts`: Already handles all 5 new fields at runtime — no injector changes needed in this phase

### Established Patterns
- System prompt lives as a module-level `const SYSTEM_PROMPT` string in `route.ts` — keep same pattern
- Zod `zodOutputFormat` constrains LLM output to schema — the allowlist validation is an additional runtime check *after* schema validation, not replacing it
- All test files use `vi.resetAllMocks()` for isolation (Phase 4 decision) — any new tests must follow this pattern

### Integration Points
- `globals.css` `@theme inline` block: `--font-sans: var(--font-sans)` already present at line ~75; add `--font-display` and `--font-serif` immediately after
- `route.ts` imports: `zodOutputFormat`, `themeTokensSchema`, `Anthropic` — no new top-level imports needed unless adding the allowlist JSON import

</code_context>

<specifics>
## Specific Ideas

- The existing system prompt already has good font category lists organized by aesthetic vibe. The restructure should keep this structure and extend it with the new fields rather than rewriting from scratch.
- STATE.md Pending Todo: "Decide implementation detail for font catalog (build-time generated JSON vs. bundled static array) before planning Phase 10" — resolved in D-01: static JSON array checked into repo.
- The 4 italic-eligible fonts (Playfair Display, Cormorant Garamond, Lora, Fraunces) are locked from TYPO-06 — these should be explicitly listed in the system prompt as the ONLY fonts where `headingFontStyle: "italic"` is valid.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 10-llm-system-prompt-and-css-bridge*
*Context gathered: 2026-04-02*

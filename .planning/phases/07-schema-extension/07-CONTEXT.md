# Phase 7: Schema Extension - Context

**Gathered:** 2026-03-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Extend `typographySchema` in `src/lib/tokens/schema.ts` with 5 new fields — `headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, `headingFontStyle` — all backward-compatible via `.default()`, with a `bodyFontWeight >= 300` validation floor. No UI changes. No injector changes. No preset changes. Schema + types only.

</domain>

<decisions>
## Implementation Decisions

### New Fields
- **D-01:** Five new fields added flat inside the existing `typographySchema` object — alongside `fontFamilySans`, `fontWeight`, etc. No sub-objects or nesting.
- **D-02:** `headingFontFamily` — `z.string().default("Inter")`
- **D-03:** `bodyFontFamily` — `z.string().default("Inter")`
- **D-04:** `headingFontWeight` — `z.number().int().min(100).max(900).default(700)`
- **D-05:** `bodyFontWeight` — `z.number().int().min(300).max(900).default(400)` — min(300) enforces the WCAG legibility floor (TYPO-02)
- **D-06:** `headingFontStyle` — `z.string().default("normal")` — accepts any CSS font-style value (e.g. "normal", "italic", "oblique") for flexibility; not restricted to an enum

### Backward Compatibility
- **D-07:** All five new fields carry `.default()` values so a theme object missing these fields (e.g. loaded from pre-v1.1 localStorage) passes Zod validation without error
- **D-08:** Default values mirror what every existing preset already uses — no visual change for pre-v1.1 themes after migration

### Existing Fields
- **D-09:** `fontWeight`, `fontWeightBold`, `fontFamilySans`, `fontFamilyMono` are preserved unchanged — no renames, no removals, no type changes

### Test Approach
- **D-10:** TDD — failing test stubs written first (Plan 1), then implementation to make them pass (Plan 2). Consistent with Phase 1 pattern.

### Claude's Discretion
- Exact test file location and naming — follow Phase 1 convention (`src/__tests__/`)
- Whether to add a `headingFontStyle` format note or just leave it as open string with default

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Schema
- `src/lib/tokens/schema.ts` — Existing Zod schema; the file being extended. All 5 new fields go into `typographySchema` here.
- `src/lib/tokens/index.ts` — Public barrel for the tokens module; `TypographyTokens` type re-exported here must reflect new fields.

### Requirements
- `.planning/REQUIREMENTS.md` §TYPO-01, §TYPO-02 — The two requirements this phase satisfies. TYPO-01 defines the 5 fields + backward compat; TYPO-02 defines the bodyFontWeight floor.

### Existing Tests (for non-regression reference)
- `src/__tests__/` — All existing test files must continue to pass after this change.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `typographySchema` (schema.ts:43) — flat `z.object({...})` that the 5 new fields extend directly
- `TypographyTokens` type — derived via `z.infer<typeof typographySchema>`; will automatically include new fields once schema is updated
- `z.enum(["compact", "default", "relaxed"])` in `shapeSchema` — existing pattern for enums; `headingFontStyle` intentionally deviates (uses `z.string()` for CSS flexibility)

### Established Patterns
- All schema types derived via `z.infer<>` — no separate manual interface definitions
- Public API exposed through `src/lib/tokens/index.ts` barrel — new type exports go here
- TDD pattern: failing stubs in `src/__tests__/`, implementation in `src/lib/`

### Integration Points
- Downstream phases (8: Preset Personalization, 9: Injector, 10: LLM Prompt) all read `ThemeTokens` — adding `.default()` values ensures they get valid data without code changes in this phase
- localStorage persistence reads/writes `ThemeTokens` objects — `.default()` values handle the migration transparently

</code_context>

<specifics>
## Specific Ideas

- `headingFontStyle` is `z.string()` not `z.enum()` because CSS `font-style` accepts values beyond "normal" and "italic" (e.g. "oblique", "oblique 20deg") — flexibility preferred over strictness here while "normal" and "italic" remain the expected runtime values

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 07-schema-extension*
*Context gathered: 2026-03-27*

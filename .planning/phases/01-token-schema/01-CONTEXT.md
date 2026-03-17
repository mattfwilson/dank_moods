# Phase 1: Token Schema - Context

**Gathered:** 2026-03-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Define the canonical ThemeTokens TypeScript contract, derive a Zod schema from it, implement a WCAG AA contrast checker, and build the hex-to-HSL-channel converter shadcn/ui requires. No CSS injection, no UI — this is the data layer every downstream phase derives from.

</domain>

<decisions>
## Implementation Decisions

### Color naming model
- Token keys mirror shadcn/ui's exact CSS variable names — no abstract semantic model, no translation layer
- Full variable set (~22 tokens per mode): background, foreground, card, card-foreground, popover, popover-foreground, primary, primary-foreground, secondary, secondary-foreground, muted, muted-foreground, accent, accent-foreground, destructive, destructive-foreground, border, input, ring, chart-1, chart-2, chart-3, chart-4, chart-5
- This is the exact set the CSS injector (Phase 2) will write to `:root`

### Light/dark structure
- Colors are nested under `colors.light` and `colors.dark` keys inside ThemeTokens
- Both light and dark color sets are required — no optional/partial themes
- Shape: `{ colors: { light: ShadcnColorSet, dark: ShadcnColorSet }, typography: TypographyTokens, shape: ShapeTokens, motion: MotionTokens }`

### WCAG enforcement model
- Contrast checker returns a result object — soft warn, not hard fail
- Return shape: `{ passed: boolean, results: ContrastResult[] }` where each result includes the pair, contrast ratio, and pass/fail
- Caller (Phase 4 LLM layer, Phase 2 injector) decides whether to block, retry, or log
- Check semantic foreground/background pairs only (~7 pairs per mode): foreground/background, primary-foreground/primary, secondary-foreground/secondary, muted-foreground/muted, accent-foreground/accent, destructive-foreground/destructive, card-foreground/card
- Verify both light and dark mode color sets — results returned per mode
- WCAG AA threshold: 4.5:1 for normal text

### Color storage format
- Colors stored as hex strings in ThemeTokens (e.g., `#0f172a`)
- Zod schema validates `#rrggbb` and `#rrggbbaa` formats only — strict regex, no shorthand #rgb accepted
- Conversion to HSL channel format (`222.2 47.4% 11.2%`) happens at injection time (Phase 2), not in the token store
- WCAG checker converts hex → relative luminance internally

### Claude's Discretion
- Non-color token formats: typography (font family strings, size scale, font weights), shape (border radius scale, density enum), motion (duration values, easing curves) — Claude chooses idiomatic TypeScript representations
- Exact ContrastResult type shape
- Whether to use `z.infer<typeof schema>` or co-define TypeScript interface + Zod schema

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### shadcn/ui token surface
- No external spec file — the canonical CSS variable list is derived from the full shadcn/ui variable set documented in the decisions above (22 tokens per mode). Downstream agents should verify against the current shadcn/ui `globals.css` convention.

### Requirements
- `.planning/REQUIREMENTS.md` — TOK-01, TOK-02, TOK-03, TOK-04 (token coverage requirements), GEN-06 (WCAG validation requirement)

No external ADRs or design docs yet — requirements are fully captured in decisions above and REQUIREMENTS.md.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- None — project has no existing codebase. This is a greenfield implementation.

### Established Patterns
- None yet — Phase 1 establishes the patterns all subsequent phases follow.

### Integration Points
- Phase 2 (Theming Engine) will import ThemeTokens interface and Zod schema to validate presets and inject CSS
- Phase 4 (LLM Generation) will use the Zod schema to validate LLM output and the WCAG checker to enforce GEN-06
- Phase 5 (Export) will use ThemeTokens as the source for CSS variables, Tailwind config, and Style Dictionary JSON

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

*Phase: 01-token-schema*
*Context gathered: 2026-03-17*

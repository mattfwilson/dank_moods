# Phase 1: Token Schema - Research

**Researched:** 2026-03-17
**Domain:** TypeScript design token schema, Zod v4 validation, WCAG AA contrast, hex-to-HSL color conversion
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Color naming model**
- Token keys mirror shadcn/ui's exact CSS variable names — no abstract semantic model, no translation layer
- Full variable set (~22 tokens per mode): background, foreground, card, card-foreground, popover, popover-foreground, primary, primary-foreground, secondary, secondary-foreground, muted, muted-foreground, accent, accent-foreground, destructive, destructive-foreground, border, input, ring, chart-1, chart-2, chart-3, chart-4, chart-5
- This is the exact set the CSS injector (Phase 2) will write to `:root`

**Light/dark structure**
- Colors are nested under `colors.light` and `colors.dark` keys inside ThemeTokens
- Both light and dark color sets are required — no optional/partial themes
- Shape: `{ colors: { light: ShadcnColorSet, dark: ShadcnColorSet }, typography: TypographyTokens, shape: ShapeTokens, motion: MotionTokens }`

**WCAG enforcement model**
- Contrast checker returns a result object — soft warn, not hard fail
- Return shape: `{ passed: boolean, results: ContrastResult[] }` where each result includes the pair, contrast ratio, and pass/fail
- Caller (Phase 4 LLM layer, Phase 2 injector) decides whether to block, retry, or log
- Check semantic foreground/background pairs only (~7 pairs per mode): foreground/background, primary-foreground/primary, secondary-foreground/secondary, muted-foreground/muted, accent-foreground/accent, destructive-foreground/destructive, card-foreground/card
- Verify both light and dark mode color sets — results returned per mode
- WCAG AA threshold: 4.5:1 for normal text

**Color storage format**
- Colors stored as hex strings in ThemeTokens (e.g., `#0f172a`)
- Zod schema validates `#rrggbb` and `#rrggbbaa` formats only — strict regex, no shorthand #rgb accepted
- Conversion to HSL channel format (`222.2 47.4% 11.2%`) happens at injection time (Phase 2), not in the token store
- WCAG checker converts hex → relative luminance internally

### Claude's Discretion
- Non-color token formats: typography (font family strings, size scale, font weights), shape (border radius scale, density enum), motion (duration values, easing curves) — Claude chooses idiomatic TypeScript representations
- Exact ContrastResult type shape
- Whether to use `z.infer<typeof schema>` or co-define TypeScript interface + Zod schema

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| GEN-06 | All generated themes are validated programmatically against WCAG AA accessibility standards (contrast ratios, minimum font sizes, spacing legibility) before being applied | WCAG AA formula documented in "WCAG Contrast Calculation" pattern; checker function shape locked by CONTEXT.md |
| TOK-01 | Generated theme includes a full semantic color palette (primary, secondary, accent, neutral, surface, destructive) for both light and dark modes | ShadcnColorSet interface with 22-token set covers this; light/dark nesting structure defined |
| TOK-02 | Generated theme includes typography tokens (font family pairing, size scale, font weights) | TypographyTokens type recommended in "Claude's Discretion" patterns section |
| TOK-03 | Generated theme includes shape and spacing tokens (border radius scale, component density: compact/default/relaxed) | ShapeTokens type with border-radius scale and density enum documented |
| TOK-04 | Generated theme includes motion tokens (easing curves, transition duration) | MotionTokens type with duration and easing documented |
</phase_requirements>

---

## Summary

Phase 1 defines the single source of truth that all downstream phases import. The output is four pure TypeScript/Zod files: the `ThemeTokens` interface (and its sub-types), the Zod schema derived from it, a WCAG AA contrast checker, and a hex-to-HSL-channel converter. No UI, no CSS injection, no LLM calls — this is the data contract layer.

The most important research finding is a **color format discontinuity** in shadcn/ui: current shadcn/ui (Tailwind 4 era) uses OKLCH (`oklch(0.145 0 0)`) internally, not the legacy HSL channel string format (`222.2 47.4% 11.2%`). The CONTEXT.md explicitly locks the decision to build a hex-to-HSL-channel converter, which was the correct format for shadcn/ui + Tailwind 3. The planner must be aware of this tension and build the converter as specified — Phase 2 will resolve which format to inject, but Phase 1 must deliver the hex-to-HSL-channel utility as locked.

For the Zod schema, use `z.infer<typeof themeTokensSchema>` as the TypeScript type — single source of truth, no co-defined interface to keep in sync. Zod v4 (latest: 4.3.6) has a different import idiom (`import * as z from "zod"`) and promotes string format helpers to top-level (`z.email()` not `.email()`), but the core `z.object()`, `z.string().regex()`, `z.number()`, and `z.enum()` APIs are unchanged.

**Primary recommendation:** Define the Zod schema first, derive the TypeScript type via `z.infer`, then implement the three utility functions (WCAG checker, hex-to-HSL converter). All four deliverables fit in `src/lib/tokens/`.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 5.9.3 | Type definitions, `z.infer` | Project-wide standard; token interfaces are consumed everywhere |
| zod | 4.3.6 | Runtime schema validation of token objects | Standard validation library; v4 is now stable, 14x faster than v3 |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| vitest | 4.1.0 | Unit tests for schema, WCAG checker, converter | All logic in this phase is pure functions — vitest is the right harness |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| zod v4 | zod v3 | v3 is in maintenance mode; v4 is stable and faster. No reason to pin to v3 for new code. |
| z.infer (single source) | Co-defined interface + schema | Co-defining requires keeping interface and schema in sync — fragile. `z.infer` is the Zod v4 recommended pattern. |
| Pure function WCAG checker | wcag-contrast npm package | The wcag-contrast package is tiny but adds a dependency. The formula is 3 lines of math — hand-rolling is appropriate here. |

**Installation:**
```bash
npm install zod
npm install -D vitest @vitest/ui
```

**Version verification (confirmed 2026-03-17):**
- `zod@latest` → `4.3.6` (verified via npm registry)
- `vitest@latest` → `4.1.0` (verified via npm registry)
- `typescript@latest` → `5.9.3` (verified via npm registry)

---

## Architecture Patterns

### Recommended Project Structure
```
src/
├── lib/
│   └── tokens/
│       ├── schema.ts          # Zod schema + z.infer types (ThemeTokens, ShadcnColorSet, etc.)
│       ├── wcag.ts            # checkContrast(theme) → ContrastCheckResult
│       ├── color.ts           # hexToHslChannels(hex) → string ("222.2 47.4% 11.2%")
│       └── index.ts           # re-exports all public symbols
└── __tests__/
    └── tokens/
        ├── schema.test.ts
        ├── wcag.test.ts
        └── color.test.ts
```

### Pattern 1: Zod Schema as Single Source of Truth

**What:** Define the Zod schema first. Export TypeScript types via `z.infer`. Never write a separate interface that mirrors the schema.

**When to use:** Always, for any validated data boundary in this project.

**Example:**
```typescript
// Source: https://zod.dev/api?id=objects + zod.dev/v4
import * as z from "zod";

const hexColorSchema = z.string().regex(
  /^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/,
  "Must be #rrggbb or #rrggbbaa"
);

const shadcnColorSetSchema = z.object({
  background:             hexColorSchema,
  foreground:             hexColorSchema,
  card:                   hexColorSchema,
  "card-foreground":      hexColorSchema,
  popover:                hexColorSchema,
  "popover-foreground":   hexColorSchema,
  primary:                hexColorSchema,
  "primary-foreground":   hexColorSchema,
  secondary:              hexColorSchema,
  "secondary-foreground": hexColorSchema,
  muted:                  hexColorSchema,
  "muted-foreground":     hexColorSchema,
  accent:                 hexColorSchema,
  "accent-foreground":    hexColorSchema,
  destructive:            hexColorSchema,
  "destructive-foreground": hexColorSchema,
  border:                 hexColorSchema,
  input:                  hexColorSchema,
  ring:                   hexColorSchema,
  "chart-1":              hexColorSchema,
  "chart-2":              hexColorSchema,
  "chart-3":              hexColorSchema,
  "chart-4":              hexColorSchema,
  "chart-5":              hexColorSchema,
});

export type ShadcnColorSet = z.infer<typeof shadcnColorSetSchema>;
```

### Pattern 2: Non-Color Token Type Design (Claude's Discretion)

**What:** Idiomatic TypeScript representations for typography, shape, and motion tokens.

**When to use:** These sub-types are under Claude's discretion per CONTEXT.md.

**Recommended representations:**

```typescript
// Typography — strings for families/sizes, number literals for weight
const typographySchema = z.object({
  fontFamilySans:    z.string(),  // e.g. "Inter, sans-serif"
  fontFamilyMono:    z.string(),  // e.g. "JetBrains Mono, monospace"
  fontSizeBase:      z.string(),  // e.g. "1rem"
  fontSizeSm:        z.string(),  // e.g. "0.875rem"
  fontSizeLg:        z.string(),  // e.g. "1.125rem"
  fontSizeXl:        z.string(),  // e.g. "1.25rem"
  fontWeight:        z.number().int().min(100).max(900),       // e.g. 400
  fontWeightBold:    z.number().int().min(100).max(900),       // e.g. 700
  lineHeight:        z.string(),  // e.g. "1.5"
});

// Shape — radius scale + density as enum
const shapeSchema = z.object({
  borderRadiusSm:  z.string(),   // e.g. "0.25rem"
  borderRadiusMd:  z.string(),   // e.g. "0.5rem"
  borderRadiusLg:  z.string(),   // e.g. "0.75rem"
  borderRadiusFull: z.string(),  // e.g. "9999px"
  density: z.enum(["compact", "default", "relaxed"]),
});

// Motion — duration strings + easing strings
const motionSchema = z.object({
  durationFast:   z.string(),    // e.g. "100ms"
  durationBase:   z.string(),    // e.g. "200ms"
  durationSlow:   z.string(),    // e.g. "300ms"
  easingDefault:  z.string(),    // e.g. "ease-in-out"
  easingEnter:    z.string(),    // e.g. "ease-out"
  easingExit:     z.string(),    // e.g. "ease-in"
});
```

**Rationale:** Strings for CSS values (validated by regex where beneficial) rather than raw numbers avoids a second conversion step. The density enum is cleaner than a string and gives compile-time exhaustiveness checking when Phase 2 translates it to spacing multipliers.

### Pattern 3: WCAG Contrast Calculation

**What:** Implement relative luminance and contrast ratio directly — no external dependency.

**Formula (WCAG 2.1, HIGH confidence — verified via w3.org):**

```typescript
// Source: https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html

function hexToRgbNormalized(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return [r, g, b];
}

function linearize(channel: number): number {
  return channel <= 0.04045
    ? channel / 12.92
    : Math.pow((channel + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgbNormalized(hex).map(linearize);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker  = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
```

**Thresholds (WCAG 2.1 AA):**
- Normal text: 4.5:1 minimum
- Large text (18pt+ or 14pt+ bold): 3:1 minimum
- Phase 1 only checks 4.5:1 (normal text) per locked CONTEXT.md decision

### Pattern 4: Hex-to-HSL-Channel Converter

**What:** Convert `#rrggbb` to the space-separated HSL channel string that the legacy shadcn/ui CSS variable convention requires: `"222.2 47.4% 11.2%"` (no `hsl()` wrapper, no commas).

**Context:** shadcn/ui + Tailwind 4 now uses OKLCH internally (MEDIUM confidence, verified via ui.shadcn.com/docs/theming). However, CONTEXT.md **locks** delivery of the hex-to-HSL-channel converter for Phase 2 consumption. Phase 2 will determine the actual injection format. Build the converter exactly as specified.

```typescript
// hex-to-HSL channel converter — produces "H S% L%" format
export function hexToHslChannels(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case r: h = ((g - b) / delta + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / delta + 2) / 6; break;
      case b: h = ((r - g) / delta + 4) / 6; break;
    }
  }

  const hDeg = Math.round(h * 3600) / 10;   // 1 decimal place
  const sPct = Math.round(s * 1000) / 10;    // 1 decimal place
  const lPct = Math.round(l * 1000) / 10;    // 1 decimal place

  return `${hDeg} ${sPct}% ${lPct}%`;
}
```

**Note on shadcn/ui format evolution:** The fetched ui.shadcn.com/docs/theming shows OKLCH values (`oklch(0.145 0 0)`) in current shadcn/ui. The Tailwind v4 migration page confirms "HSL colors are now converted to OKLCH." The old HSL channel string format was the convention for shadcn/ui + Tailwind 3. Phase 2 must decide which format to inject; Phase 1 delivers the hex-to-HSL-channel utility as locked.

### Anti-Patterns to Avoid

- **Co-defined interface + Zod schema:** Maintains two representations of the same shape. Use `z.infer` only.
- **Accepting shorthand hex (`#rgb`):** The regex must be strict. `#f00` is valid CSS but LLMs using it would bypass meaningful validation. Locked decision: `#rrggbb` and `#rrggbbaa` only.
- **Throwing on WCAG failure:** The contrast checker must return a result object, not throw. The caller decides what to do with failures.
- **Converting color format at token storage time:** Colors stay as hex in ThemeTokens. Conversion to any injection format happens at injection time (Phase 2), not here.
- **Using `import { z } from "zod"` (Zod v3 style):** Zod v4 prefers `import * as z from "zod"`. Both work but the v4 docs consistently show the namespace import.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Schema validation | Custom validator functions | `zod` | Zod handles union types, optional fields, nested objects, and error messages. Hand-rolled validators miss edge cases. |
| Relative luminance from non-hex formats | Own color parsing library | Keep hex-only in ThemeTokens | The CONTEXT.md decision to store only hex simplifies everything — no need to parse `rgb()`, `oklch()`, `hsl()` etc. in the WCAG checker. |

**Key insight:** This phase is deliberately low-dependency. The three utility functions (contrast checker, hex-to-HSL, luminance) are pure math with no edge cases beyond what the hex regex already eliminates. Zod handles the validation complexity. Everything else is TypeScript type definitions.

---

## Common Pitfalls

### Pitfall 1: shadcn/ui CSS Variable Key Names Contain Hyphens

**What goes wrong:** The 22 shadcn/ui token names include hyphens (e.g., `card-foreground`, `primary-foreground`). In a TypeScript object type these must be quoted: `"card-foreground": string`. Using camelCase keys (`cardForeground`) creates a mismatch with the CSS variable names Phase 2 must inject, requiring a translation layer that was explicitly ruled out by CONTEXT.md.

**Why it happens:** TypeScript objects with identifier keys look cleaner. The temptation is to camelCase everything.

**How to avoid:** Use quoted string keys in both the Zod schema and the inferred type. The schema is the contract; it must match the CSS variable names exactly.

**Warning signs:** Any camelCase key in `ShadcnColorSet`.

### Pitfall 2: Zod v4 Import Idiom Changed

**What goes wrong:** Code written with `import { z } from "zod"` (v3 style). Works in v4 but misses v4-specific exports and the `zod/mini` tree-shaking entry point.

**How to avoid:** Use `import * as z from "zod"` throughout. The Zod v4 docs and examples all use this form.

**Warning signs:** `import { z } from "zod"` in any token schema file.

### Pitfall 3: Zod String Format Helpers Are Now Top-Level in v4

**What goes wrong:** Code using `.email()`, `.url()` etc. as chained string methods may behave differently in Zod v4, where these are promoted to standalone top-level functions (`z.email()` not `z.string().email()`).

**How to avoid:** For this phase, only `z.string().regex(...)` is needed (for hex validation). No string format helpers required. This pitfall only applies if more complex validators are added.

**Warning signs:** `z.string().email()` chaining — use `z.email()` in v4.

### Pitfall 4: Contrast Ratio Not Using Raw (Unrounded) Luminance Values

**What goes wrong:** Rounding relative luminance values before computing the contrast ratio. WCAG specifically states "the computed values should not be rounded (e.g., 4.499:1 would not meet the 4.5:1 threshold)."

**How to avoid:** Round only the final contrast ratio value for display purposes. Keep all intermediate luminance values as full-precision floats.

**Warning signs:** Any `Math.round()` or `.toFixed()` call inside `relativeLuminance()`.

### Pitfall 5: Forgetting #rrggbbaa (8-digit hex) in the Converter

**What goes wrong:** The hex-to-HSL-channel converter only handles 6-digit hex. The Zod schema accepts 8-digit hex (`#rrggbbaa`) per the locked decision. If `hexToHslChannels("#0f172a80")` is called with an 8-digit input, the converter silently produces wrong output (it reads the wrong byte offsets).

**How to avoid:** In the converter, strip the alpha channel if present before processing: `const base = hex.slice(0, 7)`. The alpha component is irrelevant for HSL computation in most cases (CSS HSL has no alpha in the 3-argument form). Document this behavior explicitly.

**Warning signs:** A converter that doesn't check `hex.length`.

---

## Code Examples

Verified patterns from official sources:

### Complete ThemeTokens Schema Skeleton

```typescript
// Source: CONTEXT.md locked decisions + Zod v4 docs (zod.dev/api)
import * as z from "zod";

const hexColorSchema = z.string().regex(
  /^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/,
  "Color must be #rrggbb or #rrggbbaa hex format"
);

const shadcnColorSetSchema = z.object({
  "background":              hexColorSchema,
  "foreground":              hexColorSchema,
  "card":                    hexColorSchema,
  "card-foreground":         hexColorSchema,
  "popover":                 hexColorSchema,
  "popover-foreground":      hexColorSchema,
  "primary":                 hexColorSchema,
  "primary-foreground":      hexColorSchema,
  "secondary":               hexColorSchema,
  "secondary-foreground":    hexColorSchema,
  "muted":                   hexColorSchema,
  "muted-foreground":        hexColorSchema,
  "accent":                  hexColorSchema,
  "accent-foreground":       hexColorSchema,
  "destructive":             hexColorSchema,
  "destructive-foreground":  hexColorSchema,
  "border":                  hexColorSchema,
  "input":                   hexColorSchema,
  "ring":                    hexColorSchema,
  "chart-1":                 hexColorSchema,
  "chart-2":                 hexColorSchema,
  "chart-3":                 hexColorSchema,
  "chart-4":                 hexColorSchema,
  "chart-5":                 hexColorSchema,
});

const themeTokensSchema = z.object({
  colors: z.object({
    light: shadcnColorSetSchema,
    dark:  shadcnColorSetSchema,
  }),
  typography: typographySchema,  // see Pattern 2
  shape:      shapeSchema,       // see Pattern 2
  motion:     motionSchema,      // see Pattern 2
});

export type ThemeTokens    = z.infer<typeof themeTokensSchema>;
export type ShadcnColorSet = z.infer<typeof shadcnColorSetSchema>;
```

### ContrastCheckResult Type (Claude's Discretion)

```typescript
// Recommended shape — satisfies CONTEXT.md return contract
export type ContrastPairResult = {
  pair: string;          // e.g. "primary-foreground / primary"
  foreground: string;    // hex value
  background: string;    // hex value
  ratio: number;         // e.g. 5.23 (unrounded for comparison, rounded for display)
  passes: boolean;       // ratio >= 4.5
};

export type ModeContrastResults = {
  mode: "light" | "dark";
  results: ContrastPairResult[];
};

export type ContrastCheckResult = {
  passed: boolean;                  // true only if ALL pairs in BOTH modes pass
  modes: ModeContrastResults[];
};
```

### checkContrast Function Signature

```typescript
// Source: CONTEXT.md return shape + WCAG formula
export function checkContrast(theme: ThemeTokens): ContrastCheckResult {
  const pairs: Array<[keyof ShadcnColorSet, keyof ShadcnColorSet]> = [
    ["foreground",              "background"],
    ["primary-foreground",      "primary"],
    ["secondary-foreground",    "secondary"],
    ["muted-foreground",        "muted"],
    ["accent-foreground",       "accent"],
    ["destructive-foreground",  "destructive"],
    ["card-foreground",         "card"],
  ];
  // ... check both theme.colors.light and theme.colors.dark
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `import { z } from "zod"` (v3) | `import * as z from "zod"` (v4) | Zod v4 stable (2025) | Minor import change; both work but v4 docs use namespace import |
| `z.string().email()` chained method | `z.email()` top-level function | Zod v4 | Not relevant to this phase (no email fields) but important to know |
| shadcn/ui HSL channel format `"222.2 47.4% 11.2%"` | shadcn/ui OKLCH format `oklch(0.145 0 0)` | Tailwind v4 migration (2025) | Phase 1 still delivers hex-to-HSL-channel as locked; Phase 2 resolves injection format |
| Zod v3 (12.47KB gzipped) | Zod v4 (5.36KB gzipped) | Zod v4 stable (2025) | 2.3x smaller bundle; 14x faster string parsing |

**Deprecated/outdated:**
- `zod@3.x`: In maintenance mode as of 2025. New projects should use v4.
- shadcn/ui HSL channel format: Superseded by OKLCH in the Tailwind 4 era. Still functional if the CSS variables are wrapped differently, but Phase 2 must verify the injection format before using the hex-to-HSL-channel output.

---

## Open Questions

1. **shadcn/ui HSL channel format vs OKLCH**
   - What we know: Current shadcn/ui theming docs show OKLCH values. The Tailwind v4 migration confirms "HSL colors are now converted to OKLCH." The legacy shadcn/ui + Tailwind 3 used `hsl(var(--primary))` with HSL channel strings.
   - What's unclear: Whether the project will use Tailwind 3 or 4, and which CSS variable injection format Phase 2 will need.
   - Recommendation: Deliver the hex-to-HSL-channel converter as locked by CONTEXT.md. Phase 2 must verify the actual shadcn/ui + Tailwind version before deciding what converter output format to use. Consider also delivering a `hexToOklch()` function in `color.ts` for Phase 2 to use if needed — this is additive, not a change to the locked spec.

2. **Chart tokens (chart-1 through chart-5) and WCAG checking**
   - What we know: The 22-token set includes chart colors. The WCAG checker only checks 7 semantic pairs (locked).
   - What's unclear: Whether chart colors should be contrast-checked against any background.
   - Recommendation: Do not check chart colors in Phase 1. The locked WCAG pairs list does not include chart colors. This is fine — chart colors are presentational data, not text.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.0 |
| Config file | `vitest.config.ts` — Wave 0 |
| Quick run command | `vitest run src/__tests__/tokens/` |
| Full suite command | `vitest run` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TOK-01 | `themeTokensSchema` accepts a complete 22-token light+dark color set | unit | `vitest run src/__tests__/tokens/schema.test.ts` | ❌ Wave 0 |
| TOK-01 | `themeTokensSchema` rejects an object missing any of the 22 color keys | unit | `vitest run src/__tests__/tokens/schema.test.ts` | ❌ Wave 0 |
| TOK-01 | `themeTokensSchema` rejects shorthand hex `#rgb` | unit | `vitest run src/__tests__/tokens/schema.test.ts` | ❌ Wave 0 |
| TOK-02 | `themeTokensSchema` accepts valid typography token values | unit | `vitest run src/__tests__/tokens/schema.test.ts` | ❌ Wave 0 |
| TOK-03 | `themeTokensSchema` accepts valid shape tokens; density enum rejects unlisted values | unit | `vitest run src/__tests__/tokens/schema.test.ts` | ❌ Wave 0 |
| TOK-04 | `themeTokensSchema` accepts valid motion tokens | unit | `vitest run src/__tests__/tokens/schema.test.ts` | ❌ Wave 0 |
| GEN-06 | `checkContrast()` returns `passed: false` for a pair below 4.5:1 | unit | `vitest run src/__tests__/tokens/wcag.test.ts` | ❌ Wave 0 |
| GEN-06 | `checkContrast()` returns `passed: true` for all pairs above 4.5:1 | unit | `vitest run src/__tests__/tokens/wcag.test.ts` | ❌ Wave 0 |
| GEN-06 | `checkContrast()` returns results for both light and dark modes | unit | `vitest run src/__tests__/tokens/wcag.test.ts` | ❌ Wave 0 |
| GEN-06 | `contrastRatio("#ffffff", "#000000")` returns 21.0 | unit | `vitest run src/__tests__/tokens/wcag.test.ts` | ❌ Wave 0 |
| (converter) | `hexToHslChannels("#0f172a")` returns the correct HSL channel string | unit | `vitest run src/__tests__/tokens/color.test.ts` | ❌ Wave 0 |
| (converter) | `hexToHslChannels("#0f172a80")` handles 8-digit hex without wrong output | unit | `vitest run src/__tests__/tokens/color.test.ts` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `vitest run src/__tests__/tokens/`
- **Per wave merge:** `vitest run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/__tests__/tokens/schema.test.ts` — covers TOK-01 through TOK-04
- [ ] `src/__tests__/tokens/wcag.test.ts` — covers GEN-06
- [ ] `src/__tests__/tokens/color.test.ts` — covers hex-to-HSL converter
- [ ] `vitest.config.ts` — root-level Vitest config
- [ ] Framework install: `npm install -D vitest @vitest/ui` — if not already present

---

## Sources

### Primary (HIGH confidence)
- `https://zod.dev/v4` — Zod v4 stable announcement, import syntax, z.infer pattern
- `https://zod.dev/api?id=strings` — z.string().regex() API, z.object() composition
- `https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html` — complete relative luminance formula with coefficients, contrast ratio formula, AA thresholds
- npm registry (`npm view zod version`) — confirmed Zod latest: 4.3.6 (2026-03-17)
- npm registry (`npm view vitest version`) — confirmed Vitest latest: 4.1.0 (2026-03-17)
- npm registry (`npm view typescript version`) — confirmed TypeScript latest: 5.9.3 (2026-03-17)

### Secondary (MEDIUM confidence)
- `https://ui.shadcn.com/docs/theming` — current shadcn/ui CSS variable list in OKLCH format; confirms migration from HSL channel strings
- `https://ui.shadcn.com/docs/tailwind-v4` — confirms "HSL colors are now converted to OKLCH" in Tailwind v4 migration

### Tertiary (LOW confidence)
- None — all critical findings backed by primary or secondary sources.

---

## Metadata

**Confidence breakdown:**
- Standard stack (Zod v4, Vitest, TypeScript): HIGH — versions confirmed via npm registry
- Zod schema patterns (z.infer, z.object, z.string().regex): HIGH — verified via zod.dev official docs
- WCAG formula (luminance coefficients, contrast ratio): HIGH — verified via w3.org official spec
- hex-to-HSL math: HIGH — standard color science formula
- shadcn/ui OKLCH migration: MEDIUM — verified via ui.shadcn.com but could change; Phase 2 must re-verify
- Vitest test structure: HIGH — standard Vitest patterns, nothing project-specific

**Research date:** 2026-03-17
**Valid until:** 2026-04-17 (Zod v4 and shadcn/ui are active projects; re-check format decision if more than 30 days pass)

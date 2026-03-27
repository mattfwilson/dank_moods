# Architecture Research

**Domain:** Typography Intelligence — LLM-driven font selection + Google Fonts dynamic loading in an existing Next.js 15 / shadcn/ui moodboard app
**Researched:** 2026-03-27
**Confidence:** HIGH (all findings derived from direct codebase inspection)

---

## Current State Audit

Before describing changes, here is exactly what exists today. Every integration point below
is derived from the actual source files.

### What Already Works (Do Not Break)

| File | Relevant behaviour |
|------|--------------------|
| `src/lib/injector.ts` | `loadGoogleFont()` is already implemented and called for `fontFamilySans` and `fontFamilyMono`. It builds a weight string, creates/updates a `<link>` tag, and skips generic CSS keywords. |
| `src/app/api/generate/route.ts` | `SYSTEM_PROMPT` already contains an exhaustive curated font list and instructs the LLM to pick Google Fonts by aesthetic category. |
| `src/lib/tokens/schema.ts` | `typographySchema` already has `fontWeight` (number 100-900) and `fontWeightBold` (number 100-900). |
| `src/app/layout.tsx` | Hard-codes `Inter`, `JetBrains Mono`, `Urbanist` via `next/font/google` and pins CSS variables `--font-sans`, `--font-mono`, `--font-display`. |
| `src/app/globals.css` | `@theme inline` block references `--font-sans` so Tailwind's `font-sans` utility consumes it. |

### What Is Missing

1. **`fontFamilySerif` / `fontFamilyDisplay`** — no heading-specific font family field in the schema. The LLM has no output slot for a dedicated display/heading font.
2. **Per-role weight fields** — `fontWeight` is ambiguous (body? heading?). There are no fields named `fontWeightHeading` or `fontWeightBody` explicitly, though `fontWeight`/`fontWeightBold` exist.
3. **The injector does not set weight CSS vars** — `applyTheme` never writes `--font-weight-heading` or `--font-weight-body` to `:root`, so shadcn/ui components cannot consume them as tokens.
4. **`--font-serif` and `--font-display` are not driven by theme tokens** — `layout.tsx` statically loads `Urbanist` into `--font-display`; nothing in `applyTheme` touches this variable.
5. **Preset themes carry no font personality** — all six presets share the `SHARED` block (`Inter`/`JetBrains Mono`). Typography is never personalized per preset.
6. **Google Fonts URL in `injector.ts` is hardcoded to all weights `300;400;500;600;700;800;900`** — it cannot request only the weights the theme actually uses, which causes unnecessary download size.
7. **Export (`css-variables.ts`) omits typography tokens** — only exports colors, so exported CSS is incomplete for font-based theming.

---

## Standard Architecture

### System Overview

```
┌──────────────────────────────────────────────────────────────────┐
│  USER LAYER                                                       │
│  ThemeBrowser ──► useThemeStore.setGeneratedTheme()              │
│                   useThemeStore.setPreset()                       │
│                   useThemeStore.restoreSavedTheme()               │
│                   useThemeStore.restoreFromHistory()              │
└──────────────────────────┬───────────────────────────────────────┘
                           │  ThemeTokens
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│  INJECTOR LAYER  (src/lib/injector.ts)                           │
│  applyTheme(tokens, mode)                                        │
│    ├── applyShadcnColorSet()   → :root CSS variables (colors)    │
│    ├── loadGoogleFont()        → <link> tag in <head>            │
│    └── body.style.setProperty  → --font-sans / --font-mono       │
│                                   [ NEW: --font-serif            │
│                                          --font-display          │
│                                          --font-weight-heading   │
│                                          --font-weight-body ]    │
└──────────────────────────┬───────────────────────────────────────┘
                           │  runtime CSS vars cascade to
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│  CSS LAYER                                                        │
│  globals.css @theme inline                                       │
│    --font-sans: var(--font-sans)   ◄── already wired             │
│    --font-mono: var(--font-mono)   ◄── already wired             │
│    [ NEW: --font-serif: var(--font-serif)      ]                 │
│    [ NEW: --font-display: var(--font-display)  ]                 │
│  shadcn/ui consumes --font-sans, --font-serif via CSS variables  │
└──────────────────────────┬───────────────────────────────────────┘
                           │  Tailwind utilities (font-sans, etc.)
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│  SCHEMA LAYER  (src/lib/tokens/schema.ts)                        │
│  typographySchema defines what ThemeTokens.typography carries    │
│  Zod schema = source of truth for API, store, injector, exports  │
└──────────────────────────┬───────────────────────────────────────┘
                           │  generateOutputSchema extends this
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│  LLM LAYER  (src/app/api/generate/route.ts)                      │
│  SYSTEM_PROMPT  instructs font family choice by aesthetic        │
│  zodOutputFormat(generateOutputSchema) enforces structure        │
│  Claude must output valid ThemeTokens fields only                │
└──────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| `src/lib/tokens/schema.ts` | Source of truth for all token shapes. Zod schemas gate the LLM output. | Zod object schema with `.default()` on new fields for backward compat |
| `src/lib/injector.ts` | Browser-side runtime: translates tokens into CSS custom properties and loads Google Fonts `<link>` tags | Pure function, DOM side effects only, no React |
| `src/app/api/generate/route.ts` | LLM orchestration. System prompt guides semantic choices; Zod schema constrains output | Next.js Route Handler, Anthropic SDK with zodOutputFormat |
| `src/lib/themes/presets.ts` | Static preset themes — the offline fallback path | Static TS objects satisfying ThemeTokens; all share same injection path as generated themes |
| `src/app/layout.tsx` | Next.js App Router root — sets initial static font CSS vars as pre-hydration fallback | next/font/google for each font family the app may use |
| `src/app/globals.css` | CSS variable definitions and Tailwind `@theme inline` bridge | `@theme inline` block maps CSS vars to Tailwind utilities |
| `src/lib/export/css-variables.ts` | Generates CSS variable export for users | Pure serialization function |
| `src/store/theme-store.ts` | Zustand store — all theme application goes through here | No interface changes needed for v1.1; ThemeTokens shape change propagates automatically |

---

## Recommended Project Structure (Changes Only)

```
src/
├── lib/
│   └── tokens/
│       └── schema.ts         MODIFY — add fontFamilySerif, fontFamilyDisplay,
│                                       add fontWeightBody, fontWeightHeading
│   └── injector.ts           MODIFY — inject new CSS vars, dynamic weight string
│   └── themes/
│       └── presets.ts        MODIFY — give each preset its own typography block
│   └── export/
│       └── css-variables.ts  MODIFY — include typography in export output
├── app/
│   ├── globals.css           MODIFY — add --font-serif/--font-display to @theme inline
│   ├── layout.tsx            MODIFY — add --font-serif/--font-display static fallbacks
│   └── api/generate/
│       └── route.ts          MODIFY — expand SYSTEM_PROMPT for new fields
└── (no new files required)
```

No new files are necessary for v1.1. All changes are additive edits to existing files.

---

## Architectural Patterns

### Pattern 1: Additive Schema Extension with Backward-Compatible Defaults

**What:** Add new optional fields to `typographySchema` with Zod `.default()` so that
persisted themes in localStorage (which predate these fields) deserialize without error.

**When to use:** Every time the token schema gains new fields that may appear in stored data.

**Trade-offs:** New fields are never truly required from Zod's perspective unless explicitly
enforced. The LLM system prompt acts as the semantic requirement. Old persisted themes get
the default values until the user regenerates them — acceptable behavior.

**Example:**
```typescript
// BEFORE
const typographySchema = z.object({
  fontFamilySans: z.string(),
  fontFamilyMono: z.string(),
  fontWeight:     z.number().int().min(100).max(900),
  fontWeightBold: z.number().int().min(100).max(900),
});

// AFTER — additive, backward-compatible
const typographySchema = z.object({
  // Existing — keep to avoid breaking persisted themes in localStorage
  fontFamilySans:    z.string(),
  fontFamilyMono:    z.string(),
  fontWeight:        z.number().int().min(100).max(900),       // body weight (legacy name)
  fontWeightBold:    z.number().int().min(100).max(900),       // heading weight (legacy name)

  // NEW — semantic per-role fields with safe defaults
  fontFamilySerif:   z.string().default("Georgia, serif"),
  fontFamilyDisplay: z.string().default("inherit"),
  fontWeightBody:    z.number().int().min(100).max(900).default(400),
  fontWeightHeading: z.number().int().min(100).max(900).default(700),
});
```

`fontWeight` and `fontWeightBold` must be kept. They appear in all six presets and in
every saved theme currently in localStorage. Removing them would fail Zod validation on
load.

---

### Pattern 2: Dynamic Google Fonts URL from Actual Token Weights

**What:** Instead of always requesting all 7 weights, build the URL from the actual weight
values in the token. This avoids loading ~300KB+ of unused font data per family.

**When to use:** Always. Replace the hardcoded `"300;400;500;600;700;800;900"` string.

**Trade-offs:** Slightly more complex URL construction. Must deduplicate and sort weights.
If the weight requested is e.g. 500 but Google Fonts only provides 400/700, the browser
selects the nearest available — acceptable behavior for a design tool.

**Example:**
```typescript
function loadGoogleFont(
  fontFamily: string,
  linkId: string,
  weights: number[]   // array of actual values; was a hardcoded string
): void {
  const fontName = fontFamily.split(",")[0].trim().replace(/['"]/g, "");
  const generics = ["sans-serif","serif","monospace","cursive","fantasy","system-ui","inherit"];
  if (!fontName || generics.includes(fontName.toLowerCase())) return;

  const weightStr = [...new Set(weights)].sort((a, b) => a - b).join(";");
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName)}:wght@${weightStr}&display=swap`;

  let link = document.getElementById(linkId) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.id = linkId;
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  if (link.href !== url) link.href = url;
}
```

---

### Pattern 3: CSS Variable Override Cascade (Runtime Over Static)

**What:** `layout.tsx` sets `--font-sans` (and `--font-mono`) via `next/font/google` at
SSR time as a class variable on `<body>`. The injector then overrides the same variable at
runtime with `body.style.setProperty()`. The inline style wins because inline specificity
beats class specificity.

**When to use:** This pattern is already in use for `--font-sans`. Extend it identically
to `--font-serif` and `--font-display`.

**Trade-offs:** Brief flash where the static Next.js font renders before injector fires
on first load. Acceptable for a personal design tool. `--font-weight-body` and
`--font-weight-heading` go on `:root` (not `body`) since they are not competing with
a Next.js font class.

**Changes to `applyTheme`:**
```typescript
export function applyTheme(tokens: ThemeTokens, mode: "light" | "dark"): void {
  // ... existing color injection ...

  const typo = tokens.typography;
  const bodyWeight = typo.fontWeightBody ?? typo.fontWeight ?? 400;
  const headingWeight = typo.fontWeightHeading ?? typo.fontWeightBold ?? 700;

  if (typo.fontFamilySans) {
    loadGoogleFont(typo.fontFamilySans, "dm-font-sans", [bodyWeight, headingWeight]);
    document.body.style.setProperty("--font-sans", typo.fontFamilySans);
  }
  if (typo.fontFamilyMono) {
    loadGoogleFont(typo.fontFamilyMono, "dm-font-mono", [400, 500, 700]);
    document.body.style.setProperty("--font-mono", typo.fontFamilyMono);
  }
  if (typo.fontFamilySerif) {
    loadGoogleFont(typo.fontFamilySerif, "dm-font-serif", [headingWeight, bodyWeight]);
    document.body.style.setProperty("--font-serif", typo.fontFamilySerif);
  }
  if (typo.fontFamilyDisplay) {
    loadGoogleFont(typo.fontFamilyDisplay, "dm-font-display", [headingWeight]);
    document.body.style.setProperty("--font-display", typo.fontFamilyDisplay);
  }

  // Weight vars go on :root, not body (no competing Next.js class for these)
  const root = document.documentElement;
  root.style.setProperty("--font-weight-body", String(bodyWeight));
  root.style.setProperty("--font-weight-heading", String(headingWeight));
}
```

---

### Pattern 4: Per-Preset Typography (Replace SHARED constant)

**What:** Each preset gets its own `typography` object instead of inheriting from `SHARED`.
This allows e.g. `rose` to use `Cormorant Garamond` and `frost` to use `Inter`.

**When to use:** Required for v1.1. The current `SHARED` block defeats the purpose of
aesthetic variety in preset themes.

**Trade-offs:** More repetition in `presets.ts`. Mitigated by defining named typography
constant blocks that presets spread, rather than duplicating all fields inline.

**Example (abbreviated):**
```typescript
// Named typography blocks — presets spread these
const MODERN_SANS_TYPOGRAPHY = {
  fontFamilySans:    "DM Sans, sans-serif",
  fontFamilyMono:    "JetBrains Mono, monospace",
  fontFamilySerif:   "Georgia, serif",
  fontFamilyDisplay: "Space Grotesk, sans-serif",
  fontWeightBody: 400, fontWeightHeading: 600,
  fontWeight: 400, fontWeightBold: 700,      // keep legacy fields
  fontSizeBase: "1rem", fontSizeSm: "0.875rem",
  fontSizeLg: "1.125rem", fontSizeXl: "1.25rem",
  lineHeight: "1.5",
};

export const slate: ThemeTokens = {
  typography: MODERN_SANS_TYPOGRAPHY,
  shape: { ... },
  motion: { ... },
  colors: { ... },
};
```

Suggested per-preset typography assignments:

| Preset | fontFamilySans | fontFamilySerif | fontFamilyDisplay | fontWeightBody | fontWeightHeading |
|--------|----------------|-----------------|-------------------|----------------|-------------------|
| `slate` | `DM Sans` | `Georgia, serif` | `Space Grotesk` | 400 | 600 |
| `ember` | `Raleway` | `Lora, serif` | `Playfair Display, serif` | 400 | 700 |
| `frost` | `Inter` | `Georgia, serif` | `DM Sans` | 300 | 500 |
| `midnight` | `Space Grotesk` | `Georgia, serif` | `Syne` | 400 | 700 |
| `forest` | `Nunito` | `EB Garamond, serif` | `Nunito` | 400 | 600 |
| `rose` | `Cormorant Garamond, serif` | `Cormorant Garamond, serif` | `Playfair Display, serif` | 400 | 600 |

---

## Data Flow

### Theme Generation Flow (API path)

```
User types prompt
    |
    v
POST /api/generate
    |
    v
SYSTEM_PROMPT (includes typography instructions for new fields)
    |
    v
Claude returns JSON with ThemeTokens shape
    |  (including fontFamilySerif, fontFamilyDisplay, fontWeightBody, fontWeightHeading)
    v
zodOutputFormat(generateOutputSchema) validates + parses
    |
    v
useThemeStore.setGeneratedTheme(tokens, narrative, costUsd)
    |
    v
applyTheme(tokens, mode)
    |
    +---> applyShadcnColorSet()     -->  :root CSS color vars
    +---> loadGoogleFont(sans)      -->  <link id="dm-font-sans"> in <head>
    +---> loadGoogleFont(mono)      -->  <link id="dm-font-mono"> in <head>
    +---> loadGoogleFont(serif)     -->  <link id="dm-font-serif"> in <head>  [NEW]
    +---> loadGoogleFont(display)   -->  <link id="dm-font-display"> in <head> [NEW]
    +---> body.style --font-sans    -->  CSS var override
    +---> body.style --font-serif   -->  CSS var override [NEW]
    +---> body.style --font-display -->  CSS var override [NEW]
    +---> :root --font-weight-body    -->  CSS var [NEW]
    +---> :root --font-weight-heading -->  CSS var [NEW]
    |
    v
Tailwind / shadcn/ui components pick up new variable values immediately
```

### Preset Application Flow

```
User clicks preset
    |
    v
useThemeStore.setPreset(name)
    |
    v
PRESETS[name]  (now has per-preset typography with real Google Fonts families)
    |
    v
applyTheme(preset, mode)  — identical path to generated themes, no special casing
```

### shadcn/ui CSS Variable Compatibility

shadcn/ui uses `--font-sans` and `--font-mono` natively. `--font-serif` and
`--font-display` are custom additions for this app's heading and display-level text.

| CSS Variable | Who Sets It | Who Consumes It |
|---|---|---|
| `--font-sans` | `layout.tsx` (static SSR fallback), `applyTheme` (runtime override) | shadcn/ui components, `html { font-family: var(--font-sans) }` |
| `--font-mono` | `layout.tsx` (static SSR fallback), `applyTheme` (runtime override) | Code blocks, `font-mono` utility |
| `--font-serif` | `layout.tsx` static fallback (NEW), `applyTheme` (runtime) | Heading components via `font-serif` utility |
| `--font-display` | `layout.tsx` static fallback (NEW), `applyTheme` (runtime) | Hero/display text components |
| `--font-weight-body` | `applyTheme` only | Applied to `body` via CSS or component class |
| `--font-weight-heading` | `applyTheme` only | Applied to heading elements |

The `@theme inline` block in `globals.css` must add `--font-serif` and `--font-display`
for Tailwind to generate `font-serif` and `font-display` utilities from those variables.

---

## Integration Points — File-by-File Change Plan

### 1. `src/lib/tokens/schema.ts` — MODIFY

Fields to add to `typographySchema`:
- `fontFamilySerif` — `z.string().default("Georgia, serif")` — for heading/editorial text
- `fontFamilyDisplay` — `z.string().default("inherit")` — for display/hero text
- `fontWeightBody` — `z.number().int().min(100).max(900).default(400)` — semantic body weight
- `fontWeightHeading` — `z.number().int().min(100).max(900).default(700)` — semantic heading weight

Fields to keep (do not remove):
- `fontWeight` — required by all existing persisted themes in localStorage
- `fontWeightBold` — required by all existing persisted themes in localStorage

Rationale for `.default()`: Zod defaults ensure that old saved themes parsed from
localStorage pass validation even though they lack the new fields.

---

### 2. `src/lib/injector.ts` — MODIFY

Changes:
- Change `loadGoogleFont` signature: replace `weights: string` with `weights: number[]`
  and build the weight string internally from the array.
- In `applyTheme`: add `loadGoogleFont` + `body.style.setProperty` calls for
  `--font-serif` and `--font-display`.
- In `applyTheme`: add `document.documentElement.style.setProperty` calls for
  `--font-weight-body` and `--font-weight-heading`.
- Update existing `sans` and `mono` calls to pass `number[]` arrays derived from token
  values rather than hardcoded strings.

No changes to the `applyTheme` function signature — it still takes
`(tokens: ThemeTokens, mode: "light" | "dark")`. The richer `ThemeTokens` shape is
sufficient.

---

### 3. `src/app/api/generate/route.ts` — MODIFY (SYSTEM_PROMPT only)

The Zod schema drives output structure automatically via `zodOutputFormat`. Adding fields
to `typographySchema` makes Claude output them without any route.ts logic changes.
The system prompt change is purely semantic guidance to improve LLM output quality.

Add to the SYSTEM_PROMPT typography section:
```
fontFamilySerif: CSS font-family for heading/editorial text. Choose a Google Font serif
that matches the mood, or "inherit" if the theme is fully sans-serif. Examples:
"Cormorant Garamond, serif" | "Playfair Display, serif" | "Lora, serif" | "EB Garamond, serif"

fontFamilyDisplay: CSS font-family for hero/display text. Can match fontFamilySans or be
more expressive. "inherit" is valid if no display distinction is needed.

fontWeightBody: numeric weight for body text (100-900). Match to the mood:
"minimal/airy" → 300, "editorial/neutral" → 400, "technical" → 400.

fontWeightHeading: numeric weight for headings (100-900). "brutalist" → 800-900,
"editorial" → 400-600, "minimal" → 300-400. Never below 400 for WCAG legibility.
```

No changes to retry logic, fallback logic, or response handling in route.ts.

---

### 4. `src/lib/themes/presets.ts` — MODIFY

Remove the `SHARED` constant's `typography` section. Replace with per-preset `typography`
objects. Define 2-3 named typography constant blocks to avoid full repetition.

All six presets need distinct `typography` objects with real Google Fonts families
reflecting their aesthetic. See the table in Pattern 4 above for assignments.

All presets keep their existing `shape` and `motion` objects unchanged from the current
`SHARED` constant — only `typography` is individualized.

---

### 5. `src/app/globals.css` — MODIFY

Add to the `@theme inline` block:
```css
@theme inline {
  --font-sans:    var(--font-sans);     /* already present */
  --font-mono:    var(--font-mono);     /* already present — add if missing */
  --font-serif:   var(--font-serif);    /* NEW */
  --font-display: var(--font-display);  /* NEW */
}
```

This makes Tailwind generate `font-serif` and `font-display` utility classes that consume
the runtime-overridable CSS variables.

---

### 6. `src/app/layout.tsx` — MODIFY

Add a static fallback font for `--font-serif`. The existing `Urbanist` already covers
`--font-display`. A neutral serif fallback prevents unstyled flash before first injection.

```typescript
import { Inter, JetBrains_Mono, Urbanist, Lora } from "next/font/google";

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-serif",
});
```

Add `${lora.variable}` to `<body>` className.

The static font loaded here is immediately overridden by `applyTheme` at runtime. Lora is
a safe neutral serif choice — it is also one of the curated preset options so it may not
always be overridden.

---

### 7. `src/lib/export/css-variables.ts` — MODIFY

The current export only outputs color variables. Add typography token output to the CSS
variable block so users get a complete, usable export:

```
--font-family-sans: [value];
--font-family-serif: [value];
--font-family-display: [value];
--font-family-mono: [value];
--font-weight-body: [value];
--font-weight-heading: [value];
```

Non-blocking — can be done in the same phase or as a follow-up.

---

## Build Order (Phase Dependencies)

The changes form a strict dependency chain. Build in this order:

```
Step 1 — Schema (src/lib/tokens/schema.ts)
    All other files import ThemeTokens. Schema must be updated first so
    TypeScript types propagate correctly throughout the codebase.

Step 2 — Presets (src/lib/themes/presets.ts)
    Presets must satisfy the updated schema. Update them before running
    any tests that import PRESETS.

Step 3 — Injector (src/lib/injector.ts)
    Consumes ThemeTokens. With schema and presets updated, injector changes
    can be tested manually in the browser immediately by switching presets.

Step 4 — API route SYSTEM_PROMPT (src/app/api/generate/route.ts)
    Schema already handles new fields via zodOutputFormat. The prompt update
    is semantic guidance only.

Step 5 — globals.css + layout.tsx
    CSS and static font additions. Can be done alongside Step 3 or after.

Step 6 — css-variables.ts export (optional, non-blocking)
    UX polish. No dependencies on steps 1-5 other than ThemeTokens type.
```

---

## Scaling Considerations

This is a single-user personal tool. The relevant operational consideration is font loading
latency, not user scale.

| Scenario | Approach |
|----------|----------|
| First theme load | Google Fonts `<link>` added to `<head>`; browser makes CDN request (~50-150ms on fast connection) |
| Same font, different weight | URL changes → new browser request. GFonts CDN has 1-year cache for matched URLs. |
| Different font entirely | New `<link>` href. Old font stays in browser cache. |
| Offline / blocked GFonts | CSS var retains its value; browser falls back to the generic keyword in the font stack (e.g. `sans-serif`) |

The fallback keyword in every font-family value (`, sans-serif`, `, serif`, `, monospace`)
is critical for offline resilience. Never use bare font names without a generic fallback.

---

## Anti-Patterns

### Anti-Pattern 1: Removing `fontWeight` and `fontWeightBold` from the Schema

**What people do:** Rename the existing fields to `fontWeightBody`/`fontWeightHeading` in place.

**Why it's wrong:** There are saved themes in localStorage and history entries serialized
with the old field names. Removing them silently causes those themes to fail Zod validation
on restore, breaking the persistence layer.

**Do this instead:** Add the new semantic fields alongside the old ones. Use Zod `.default()`
so old persisted data still deserializes. Document old fields as deprecated but do not
delete them until a migration strategy exists.

---

### Anti-Pattern 2: Setting Font-Family Variables on `:root` Instead of `body`

**What people do:** Write `--font-sans` to `:root` in `applyTheme`.

**Why it's wrong:** `layout.tsx` sets `--font-sans` as a class variable on `<body>` via
`next/font/google`. An inline style on `body` beats a class. Setting on `:root` instead
might lose to the Next.js font class in some cascade orderings — especially if any
component explicitly references `var(--font-sans)` from within the `<body>` element.

**Do this instead:** Set font-family variables (`--font-sans`, `--font-serif`,
`--font-display`, `--font-mono`) via `document.body.style.setProperty()` as the current
injector already does for `--font-sans`. Set font-weight variables on
`document.documentElement.style` since those are not competing with any Next.js-generated
class.

---

### Anti-Pattern 3: Requesting All Font Weights Regardless of Theme Values

**What people do:** Always load `300;400;500;600;700;800;900` regardless of what the theme
uses. The current `injector.ts` does this.

**Why it's wrong:** Loads ~300-500KB per font family unnecessarily. For a two-family load
(sans + serif), this can be 600KB-1MB of unused font data transferred on every theme change.

**Do this instead:** Build the weight array from the actual token values:
`[fontWeightBody, fontWeightHeading]` deduplicated and sorted. For mono, a fixed
`[400, 500, 700]` is appropriate since mono font weight rarely varies by theme aesthetic.

---

### Anti-Pattern 4: Bypassing the Injector for Preset Application

**What people do:** Directly set CSS variables in component code for presets, bypassing
`applyTheme`.

**Why it's wrong:** Creates two divergent paths — generated themes go through the injector
(and get Google Fonts loaded), preset themes do not (and retain static Next.js fonts only).
Users see inconsistent typography behavior between preset and generated themes.

**Do this instead:** All theme application — generated, preset, saved, history restore —
must go through `applyTheme`. The store already enforces this correctly and the pattern
must be preserved.

---

## Sources

- Direct inspection of all source files in this repository (HIGH confidence — primary sources):
  - `src/lib/tokens/schema.ts`
  - `src/lib/injector.ts`
  - `src/app/api/generate/route.ts`
  - `src/lib/themes/presets.ts`
  - `src/store/theme-store.ts`
  - `src/app/globals.css`
  - `src/app/layout.tsx`
  - `src/lib/export/css-variables.ts`
- shadcn/ui CSS variable conventions — confirmed from globals.css usage patterns in this repo
- Google Fonts API v2 URL format: `fonts.googleapis.com/css2?family=Name:wght@400;700&display=swap`
- Next.js App Router `next/font/google` CSS variable pattern — confirmed from layout.tsx
- Tailwind 4 `@theme inline` CSS variable bridge — confirmed from globals.css

---

*Architecture research for: Moodboard Studio v1.1 — Typography Intelligence*
*Researched: 2026-03-27*

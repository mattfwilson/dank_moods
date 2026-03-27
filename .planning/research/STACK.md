# Technology Stack

**Project:** Moodboard Studio — v1.1 Typography Intelligence
**Researched:** 2026-03-27
**Scope:** NEW capabilities only. The baseline stack (Next.js 15, shadcn/ui New York, Tailwind 4, Zustand, culori, claude-sonnet-4-6, Zod) is already validated and in production. This document covers only what is needed to add LLM-driven font selection and dynamic Google Fonts loading.

---

## Decision: next/font vs Dynamic `<link>` Injection

**Verdict: Dynamic `<link>` injection is the only viable approach for LLM-chosen fonts. next/font cannot be used.**

### Why next/font is ruled out

`next/font` requires font loaders to be called as module-scope constants — the font family name must be a string literal known at build time. There is no API for passing a runtime string. This is a hard framework constraint, not a configuration limitation.

```typescript
// This is the ONLY way next/font works:
const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
// The family name "Inter" is a static import from "next/font/google" — not a variable.
```

LLM-selected fonts (e.g. `"Playfair Display"`) are unknown until the API response arrives. There is no path to use `next/font` for these.

### Why dynamic `<link>` injection is correct

The `injector.ts` file already implements this correctly via `loadGoogleFont()`. It creates a `<link rel="stylesheet">` element pointing to the Google Fonts CSS2 API, deduplicates by `id`, and swaps `href` when the font changes. This is the established community pattern for runtime font loading in Next.js — confirmed in [vercel/next.js discussion #51358](https://github.com/vercel/next.js/discussions/51358).

**Tradeoff acknowledged:** Dynamic `<link>` injection bypasses Next.js font optimization (no self-hosting, no preload hints, potential FOUT before swap). For a personal moodboard tool where font variety matters more than LCP scores, this is an acceptable tradeoff. Use `display=swap` in the Google Fonts URL to keep text visible during load.

### Existing baseline fonts stay as next/font

`layout.tsx` loads Inter, JetBrains Mono, and Urbanist via `next/font/google` as the default fallbacks. These provide the CSS variable scaffolding (`--font-sans`, `--font-mono`, `--font-display`) before any LLM theme is applied. This coexistence is correct — next/font sets the default, dynamic injection overrides it.

---

## No New Runtime Dependencies Needed

The infrastructure for v1.1 is already present:

| Capability | Status | Location |
|------------|--------|----------|
| `<link>` injection for Google Fonts | Already implemented | `src/lib/injector.ts` — `loadGoogleFont()` |
| CSS variable injection | Already implemented | `src/lib/injector.ts` — `applyTheme()` |
| Font family fields in ThemeTokens | Already in schema | `src/lib/tokens/schema.ts` — `fontFamilySans`, `fontFamilyMono` |
| Font weight fields in ThemeTokens | Already in schema | `src/lib/tokens/schema.ts` — `fontWeight`, `fontWeightBold` |
| Zod validation for font output | Already in place | `typographySchema` covers all fields |

**No new npm packages are required for v1.1.**

---

## Google Fonts API v2 URL Format

Use the CSS2 endpoint (`/css2`), not the legacy CSS1 endpoint. The injector's current URL pattern is correct; this section documents the full spec for weight range handling.

### Base structure

```
https://fonts.googleapis.com/css2?family=<Family+Name>:<axes>@<values>&display=swap
```

### Single font, discrete weights (current injector pattern)

```
https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&display=swap
```

### Variable font, continuous weight range (preferred for variable fonts)

```
https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@200..900&display=swap
```

Variable fonts give access to the full weight spectrum in a single file, often with no latency penalty versus a discrete weight request. When the LLM picks a font that supports variable weights, the range form is more flexible.

### Combined heading + body in one request

```
https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Inter:wght@300;400;500;600&display=swap
```

Two `family=` params in one URL → one HTTP request. The injector currently issues separate requests (one for sans, one for mono). Combining into one request is a minor optimization but not required.

### Font name encoding

Family names with spaces must use `+` or `%20`:

- `"Playfair Display"` → `Playfair+Display` or `Playfair%20Display`
- The injector's `encodeURIComponent(fontName)` handles this correctly (produces `%20`).

### Detecting variable font availability

Google Fonts silently serves variable or static files depending on what's available for the family. Requesting `wght@200..900` on a non-variable font will return discrete weights Google has available — it does not error. The range form is safe to use universally.

---

## CSS Variable Naming for Font Families

### How the existing system works

`layout.tsx` uses `next/font` with the `variable` option to output CSS classes that define `--font-sans`, `--font-mono`, and `--font-display` as scoped CSS custom properties on `<body>`:

```typescript
const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
// Generates: .inter_abc123 { --font-sans: 'Inter', ...; }
// Applied via: <body className={inter.variable}>
```

`globals.css` at line 171 maps these into Tailwind's theme:

```css
@theme inline {
  --font-sans: var(--font-sans);
  /* ... */
}
```

With `@theme inline`, Tailwind bakes the CSS variable *reference* into utility classes, not the value. So `font-sans` in a component resolves to `font-family: var(--font-sans)` at runtime. This means overriding `--font-sans` on any ancestor element at runtime will take effect.

### The injection target: `body` vs `documentElement`

The current injector sets `document.body.style.setProperty("--font-sans", ...)`. Since `next/font` defines the baseline variable on `body` (via the `.variable` className), overriding at `body` level is the right scope — it wins via CSS specificity (inline style > class rule).

Setting on `document.documentElement` (`:root`) would also work because `body` inherits from `:root`, but the inline style on `body` already wins regardless. No change needed.

### Variable names

| Variable | Scope | Purpose |
|----------|-------|---------|
| `--font-sans` | body inline style (runtime override) | Primary body/UI text font |
| `--font-mono` | body inline style (runtime override) | Code/monospace font |
| `--font-display` | body inline style (runtime override) | Optional heading display font |

The injector's current names (`--font-sans`, `--font-mono`) match exactly what Tailwind and shadcn/ui expect. These do not need to change.

### Font family value format

When setting the CSS variable, the value must be a complete `font-family` stack:

```typescript
// Correct — fallback ensures legibility if Google Fonts fails to load
document.body.style.setProperty("--font-sans", "'Playfair Display', serif")
document.body.style.setProperty("--font-mono", "'Fira Code', 'JetBrains Mono', monospace")
```

The LLM should output the font family name only (e.g. `"Playfair Display"`), and the injector appends the generic fallback (`serif`, `sans-serif`, `monospace`) based on the font role. This prevents bare single-value font stacks which break when the web font is unavailable.

---

## Schema Extension for v1.1

The `typographySchema` already has all necessary fields. The v1.1 work is about improving what the LLM puts into those fields, not changing the schema shape.

Current fields that serve v1.1 directly:

| Field | Type | v1.1 Use |
|-------|------|----------|
| `fontFamilySans` | `string` | LLM outputs specific Google Fonts name, e.g. `"Lato"` |
| `fontFamilyMono` | `string` | LLM outputs specific Google Fonts monospace name |
| `fontWeight` | `number` (100–900) | LLM infers base weight from aesthetic cues |
| `fontWeightBold` | `number` (100–900) | LLM infers bold/heading weight from aesthetic cues |

Potential addition for explicit heading font (optional, evaluate at phase plan time):

```typescript
fontFamilyDisplay: z.string().optional()
// Would map to --font-display variable
// Only needed if LLM should choose a distinct heading font separate from body
```

The existing schema is sufficient for MVP. `fontFamilyDisplay` can be deferred unless the phase plan requires it.

---

## LLM Prompt Engineering for Font Selection

No new SDK features needed. The font intelligence work is in prompt content and system instructions, not in how the API is called.

The LLM prompt needs:
1. A curated list of recommended Google Fonts families the LLM should pick from (prevents hallucinated names that don't exist in Google Fonts)
2. Clear instructions linking aesthetic descriptions to font choices (e.g. "brutalist → bold geometric sans", "elegant → refined serif with high contrast")
3. Constraint that `fontFamilySans` must be a real Google Fonts family name, not a generic stack or system font name
4. Constraint that `fontWeight` must respect WCAG legibility minimums (400 minimum for body text, never below 300)

This is prompt engineering work, not a library dependency.

---

## What NOT to Add

| Technology | Why to Avoid |
|------------|-------------|
| `@fontsource/*` packages | Installs font files into node_modules for self-hosting. Defeats the purpose of dynamic LLM-chosen fonts — you can't pre-install all possible font families at build time. |
| `fontfaceobserver` | Adds a dependency for detecting when fonts have loaded. `display=swap` in the Google Fonts URL handles FOUT acceptably for this use case. Not needed. |
| `google-fonts-css2` npm package | Wraps Google Fonts URL construction. The existing URL construction in `injector.ts` is 4 lines and already correct. Adding a package for this is unnecessary complexity. |
| Any CSS-in-JS solution for font injection | Conflicts with the existing Tailwind 4 + CSS variable approach. The `<link>` + CSS variable pattern is the right model for this project. |
| `next-fonts` or other third-party font wrappers | Adds abstraction without benefit. The project already has a working injection path. |

---

## Integration Points: Where Changes Land

For reference during phase planning:

| File | Change Type | v1.1 Work |
|------|-------------|-----------|
| `src/lib/tokens/schema.ts` | Possibly extend | Add `fontFamilyDisplay` if heading font separation is in scope |
| `src/lib/injector.ts` | Bug fix + enhancement | Fix: add fallback generic to font family value. Enhance: support `fontFamilyDisplay` if added. Consider: combine heading+body into one Google Fonts request |
| `src/app/api/generate/route.ts` | Prompt update | Enhanced typography reasoning instructions, approved fonts list |
| `src/lib/tokens/presets.ts` (or similar) | Update presets | Preset themes should specify real Google Fonts names, not generic stacks |

---

## Sources

| Claim | Confidence | Source |
|-------|------------|--------|
| next/font requires build-time font names | HIGH | [Next.js Font Optimization docs](https://nextjs.org/docs/app/getting-started/fonts) (updated 2026-03-25) |
| Dynamic `<link>` injection is confirmed working approach | HIGH | [vercel/next.js discussion #51358](https://github.com/vercel/next.js/discussions/51358) |
| Google Fonts CSS2 API `/css2` endpoint, `wght@` syntax | HIGH | [Google Fonts CSS API v2 docs](https://developers.google.com/fonts/docs/css2) |
| `display=swap` parameter on Google Fonts URL | HIGH | [Google Fonts CSS API v2 docs](https://developers.google.com/fonts/docs/css2) |
| `@theme inline` bakes CSS variable reference into utility | HIGH | [Tailwind v4 Theme docs](https://tailwindcss.com/docs/theme) |
| `@theme inline --font-sans: var(--font-sans)` pattern | HIGH | Verified directly in `src/app/globals.css` line 171 |
| `document.body.style.setProperty` overrides `next/font` variable class | HIGH | CSS cascade behavior — inline style specificity > class rule, verified in MDN [Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties) |
| Variable font range syntax `wght@200..900` | HIGH | [Google Fonts CSS API v2 docs](https://developers.google.com/fonts/docs/css2) |
| Combined multi-family request via repeated `family=` param | HIGH | [Google Fonts CSS API v2 docs](https://developers.google.com/fonts/docs/css2) |
| `fontFamilySans`, `fontFamilyMono`, `fontWeight`, `fontWeightBold` fields exist | HIGH | Verified directly in `src/lib/tokens/schema.ts` |
| `loadGoogleFont()` function exists in injector | HIGH | Verified directly in `src/lib/injector.ts` |

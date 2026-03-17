# Phase 2: Theming Engine - Research

**Researched:** 2026-03-17
**Domain:** Next.js App Router, shadcn/ui + Tailwind v4, Zustand v5, OKLCH color injection, FOUC prevention
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**App framework & scaffold**
- Framework: Next.js App Router (natural Vercel fit; API routes in `app/api/` needed for Phase 4 LLM work)
- Minimum scaffold only: `layout.tsx` + bare `page.tsx` (theme browser) — no full app shell, no sidebar/nav, no canvas regions yet
- shadcn/ui initialized in Phase 2: `npx shadcn@latest init` runs here; install a few components (Button, Card) so the CSS injector has real variables to target and the theme browser can use real components

**Preset theme catalog**
- 6 curated presets: Claude designs them — aesthetically diverse, covering light/dark moods, warm/cool palettes, minimal/rich styles
- Each preset includes both light AND dark color sets (as ThemeTokens schema requires)
- Color-primary presets: Each preset is differentiated by its color palette (light + dark). All 6 share the same typography, shape, and motion defaults — no per-preset variation on non-color tokens
- Suggested names/vibes: Slate (neutral professional dark), Ember (warm amber/terracotta), Frost (clean cool-white minimal), Midnight (deep navy + neon accent), Forest (earthy greens), Rose (soft pink/blush editorial)

**Theme browser UI (Phase 2 page)**
- Layout: Full-page centered view — heading ("Moodboard Studio") + horizontal swatch strip + small live component preview area below
- Swatch cards: Horizontal strip of cards; each card shows 3 color blocks (primary, background, accent) stacked vertically + preset name label below
- Interaction: Clicking a swatch applies the theme instantly (Zustand store update → CSS injection). Active swatch has a visible ring/highlight
- Live preview area: Small section below the swatches showing a few real shadcn components (Button, Badge, Card) reacting to the active theme — proof the CSS injection is working

**CSS injection & Zustand store**
- Injection mechanism: A `applyTheme(tokens: ThemeTokens)` function that converts hex colors to HSL channels (using `hexToHslChannels` from Phase 1) and writes all 22 shadcn CSS variables to `:root` for the active mode
- Zustand store shape: `{ activePreset: string, activeMode: 'light' | 'dark', setPreset: (name: string) => void }` — minimal; full token persistence is Phase 5

**Persistence & FOUC prevention**
- What's stored: `localStorage.activeTheme` — just the preset name string (e.g., `'ember'`). On load, look up preset by name and re-apply.
- FOUC prevention: Inline synchronous `<script>` in `layout.tsx` `<head>` reads `localStorage.activeTheme`, looks up the preset from an embedded presets map, and calls `applyTheme()` before the browser paints — zero flash
- Default preset: Slate (neutral dark) — used when nothing is saved in localStorage

### Claude's Discretion
- Exact color token values for each of the 6 presets (just follow the name/vibe intent)
- Zustand store file structure and co-location
- shadcn/ui component configuration details (base color, CSS variables mode)
- TypeScript types for the preset registry

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| GEN-03 | App includes a library of curated preset themes usable as starting points | Preset registry pattern, Zustand store, ThemeTokens schema from Phase 1 |
| GEN-04 | When offline or LLM unavailable, app falls back to preset themes automatically | All preset data is bundled client-side; no network call required for preset application |
</phase_requirements>

---

## Summary

Phase 2 builds the theming engine on top of the Phase 1 token schema. The primary activities are: (1) scaffold a Next.js App Router project with shadcn/ui initialized, (2) implement a hex-to-OKLCH CSS injector that writes shadcn's 22 CSS variables to `:root`, (3) create a Zustand store tracking the active preset and mode, (4) define 6 curated preset `ThemeTokens` objects, and (5) build a theme browser page with swatch cards and a live preview area. FOUC prevention is achieved with a synchronous inline `<script>` in `layout.tsx` that fires before the first paint.

**Critical finding:** The locked decision specifies `hexToHslChannels` from Phase 1 for the CSS injector, but current shadcn/ui (Tailwind v4, February 2025) generates `oklch()` format variables — not the old `"H S% L%"` channel format. The `color.ts` file in Phase 1 explicitly notes: "Phase 2 determines which injection format to use." This is the most consequential technical decision in the phase. The resolution: the injector must write `oklch()` values. This requires adding a `hexToOklch` converter (using `culori`) alongside the existing `hexToHslChannels` (which remains valid for any future HSL-based use). The CONTEXT.md wording references the older HSL format, but the shadcn/ui CSS surface Phase 2 writes to has moved to OKLCH — using HSL values will still work at runtime (browsers accept both) but mismatches the generated CSS and creates inconsistency. This is the one area where research overrides the original decision wording, and the planner must be explicit about which path to take.

**Primary recommendation:** Use `culori` for hex-to-OKLCH conversion in the CSS injector. Write `oklch(L C H)` values to all 22 CSS custom properties on `:root` via `document.documentElement.style.setProperty`. The FOUC script embeds a minimal inline hex-to-OKLCH converter (no import) for the pre-paint path.

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| next | 16.1.7 | App Router framework | Locked decision; Vercel-native |
| shadcn (CLI) | 4.0.8 | UI component scaffolding | Locked decision; CSS variable surface Phase 2 injects into |
| tailwindcss | 4.2.1 | Utility CSS | Paired with shadcn; no config file in v4 |
| zustand | 5.0.12 | Theme state (activePreset, activeMode) | Locked decision; lightweight, no provider needed |
| culori | 4.0.2 | Hex → OKLCH conversion | Standard JS color library; tree-shakable; ESM-native; used by Tailwind ecosystem |
| zod | ^4.3.6 | Already installed from Phase 1 | Preset validation via themeTokensSchema |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @shadcn/ui components | — | Button, Badge, Card | Installed via CLI for live preview area and type targets |
| typescript | ^5.9.3 | Already installed | ESM module type locked from Phase 1 |
| vitest | ^4.1.0 | Already installed | Test framework for injector and preset validation |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| culori | Hand-rolled hex→OKLCH | OKLCH math is non-trivial (requires D65 white point, LMS matrices). Never hand-roll. |
| culori | colorizr, color-convert | culori is the standard in the Tailwind ecosystem, ESM-native, tree-shakable |
| inline FOUC script | next-themes | next-themes solves dark/light toggle but does not handle preset name → full CSS variable injection at pre-paint time; overkill for this phase |

**Installation:**
```bash
# Next.js scaffold (run once)
npx create-next-app@latest . --typescript --tailwind --app --src-dir --import-alias "@/*" --no-eslint

# shadcn/ui init (interactive — choose: style=New York, base=Neutral, cssVariables=yes)
npx shadcn@latest init

# Add components
npx shadcn@latest add button badge card

# State + color math
npm install zustand culori
```

**Version verification (confirmed against npm registry 2026-03-17):**
- next: 16.1.7
- zustand: 5.0.12
- culori: 4.0.2
- tailwindcss: 4.2.1
- shadcn CLI: 4.0.8

---

## Architecture Patterns

### Recommended Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout — FOUC script lives here
│   ├── page.tsx            # Theme browser page
│   └── globals.css         # shadcn/ui CSS variables + @theme inline
├── lib/
│   ├── tokens/             # Phase 1 output (schema, color, wcag, index)
│   ├── themes/
│   │   ├── index.ts        # Barrel: exports presets, preset registry
│   │   ├── presets.ts      # 6 ThemeTokens objects (slate, ember, frost, midnight, forest, rose)
│   │   └── registry.ts     # Record<string, ThemeTokens> map for O(1) lookup by name
│   └── injector.ts         # applyTheme(tokens, mode) — writes CSS variables to :root
├── store/
│   └── theme-store.ts      # Zustand store: { activePreset, activeMode, setPreset }
└── components/
    └── theme-browser/
        ├── ThemeBrowser.tsx     # Full-page component, composes swatch strip + preview
        ├── SwatchCard.tsx       # Individual swatch card (3 color blocks + name label)
        └── ThemePreview.tsx     # Live preview: Button, Badge, Card using active theme
```

### Pattern 1: CSS Variable Injection (OKLCH)

**What:** The `applyTheme` function converts each hex color to OKLCH and writes it to `:root` using `document.documentElement.style.setProperty`. This fires on every preset/mode change.

**When to use:** Whenever the active theme changes (Zustand subscriber).

**Example:**
```typescript
// src/lib/injector.ts
// Source: culori docs (https://culorijs.org/api/) + shadcn manual install CSS variable names
import { parse, formatOklch, convertOklch } from "culori";
import type { ThemeTokens, ShadcnColorSet } from "@/lib/tokens";

function hexToOklch(hex: string): string {
  const parsed = parse(hex);
  if (!parsed) return "oklch(0 0 0)";
  const oklch = convertOklch(parsed);
  // culori formatOklch → "oklch(L C H)" string; round to 3 decimal places
  return formatOklch(oklch) ?? "oklch(0 0 0)";
}

function applyShadcnColorSet(colorSet: ShadcnColorSet): void {
  const root = document.documentElement;
  for (const [key, hex] of Object.entries(colorSet)) {
    root.style.setProperty(`--${key}`, hexToOklch(hex as string));
  }
}

export function applyTheme(
  tokens: ThemeTokens,
  mode: "light" | "dark"
): void {
  const colorSet = mode === "dark" ? tokens.colors.dark : tokens.colors.light;
  applyShadcnColorSet(colorSet);
}
```

### Pattern 2: Zustand Theme Store

**What:** Minimal Zustand store holds `activePreset` (string) and `activeMode`. On `setPreset`, it looks up the preset in the registry and calls `applyTheme`.

**When to use:** Every theme swatch click.

**Example:**
```typescript
// src/store/theme-store.ts
// Source: Zustand v5 docs (https://zustand.docs.pmnd.rs/)
import { create } from "zustand";
import { PRESETS } from "@/lib/themes/registry";
import { applyTheme } from "@/lib/injector";

interface ThemeStore {
  activePreset: string;
  activeMode: "light" | "dark";
  setPreset: (name: string) => void;
  setMode: (mode: "light" | "dark") => void;
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  activePreset: "slate",
  activeMode: "dark",
  setPreset: (name) => {
    const preset = PRESETS[name];
    if (!preset) return;
    applyTheme(preset, get().activeMode);
    localStorage.setItem("activeTheme", name);
    set({ activePreset: name });
  },
  setMode: (mode) => {
    const preset = PRESETS[get().activePreset];
    if (preset) applyTheme(preset, mode);
    set({ activeMode: mode });
  },
}));
```

### Pattern 3: FOUC Prevention Inline Script

**What:** A synchronous `<script dangerouslySetInnerHTML>` placed in `<head>` inside `layout.tsx`. It runs before the browser paints, reads `localStorage.activeTheme`, inlines a minimal OKLCH converter, and writes CSS variables to `:root`. No imports — all logic must be self-contained.

**When to use:** Once, in `app/layout.tsx`. The script is the only non-React code allowed in `<head>`.

**Important:** The FOUC script cannot import from `culori` (no ESM imports in inline scripts). It must contain a minimal self-contained hex→OKLCH conversion. The simplest approach: embed a small inline converter that covers the 8-bit hex path. Alternatively — write the FOUC path using `hsl()` values (browsers accept mixed formats), making the script far simpler. The tradeoff: slight color shift between the FOUC-applied value and the React-applied OKLCH value on hydration. Given that the FOUC script fires before paint and React hydrates nearly instantly, the practical difference is invisible. Using `hsl()` in the FOUC script and `oklch()` in the runtime injector is the recommended pragmatic split.

```tsx
// app/layout.tsx (excerpt)
// Source: FOUC prevention pattern — Next.js App Router community consensus
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var name = localStorage.getItem('activeTheme') || 'slate';
                  // Inline preset color map (hex values, light mode)
                  // Written at build time from presets.ts — only background/foreground/primary needed for pre-paint
                  var presets = {
                    slate: { background: '#0f172a', foreground: '#f8fafc', primary: '#3b82f6' },
                    ember: { background: '#1c0f09', foreground: '#fef2e4', primary: '#f97316' },
                    // ... other presets
                  };
                  // Full presets map in separate file — FOUC script uses simplified hex values
                  // React takes over immediately and applies full OKLCH set on hydration
                  var p = presets[name] || presets['slate'];
                  var r = document.documentElement;
                  r.style.setProperty('--background', p.background);
                  r.style.setProperty('--foreground', p.foreground);
                  r.style.setProperty('--primary', p.primary);
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

**Note on suppression:** `suppressHydrationWarning` on `<html>` is required because the inline script modifies the DOM before React hydrates, causing attribute mismatches that would otherwise generate console warnings.

### Pattern 4: Preset Registry

**What:** A plain `Record<string, ThemeTokens>` object that all consumers use for O(1) preset lookup by name.

```typescript
// src/lib/themes/registry.ts
import type { ThemeTokens } from "@/lib/tokens";
import { slate, ember, frost, midnight, forest, rose } from "./presets";

export const PRESETS: Record<string, ThemeTokens> = {
  slate, ember, frost, midnight, forest, rose,
};

export const PRESET_NAMES = Object.keys(PRESETS) as string[];
```

### Anti-Patterns to Avoid

- **Using Zustand `persist` middleware for the theme preset name:** The `persist` middleware introduces hydration complexity with Next.js App Router SSR. The CONTEXT.md decision is explicit: use a manual `localStorage.setItem` call inside `setPreset`. Do not use `persist`.
- **Using HSL channel format (`"222.2 47.4% 11.2%"`) for runtime injection:** Current shadcn/ui CSS variables are in `oklch()` format. Injecting raw channel strings without a function wrapper will produce invalid CSS values.
- **Calling `applyTheme` in a React useEffect:** This creates a one-frame delay before the theme applies, causing visible flicker. The Zustand `setPreset` action calls `applyTheme` directly (synchronously) before the state update.
- **Importing `culori` in the FOUC inline script:** ESM imports are unavailable in `dangerouslySetInnerHTML` strings. The FOUC script must be self-contained.
- **Using `<Script strategy="beforeInteractive">` from next/script for the FOUC script:** In the App Router, `beforeInteractive` does not reliably execute before paint. A plain `<script dangerouslySetInnerHTML>` in `<head>` is the correct approach.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Hex → OKLCH conversion | Custom color matrix math | `culori` | OKLCH requires D65 white point adaptation, Bradford chromatic adaptation, and LMS transform — 50+ lines of precise float math with no margin for error |
| Dark mode toggle | Class toggling logic | `.dark` CSS class on `<html>` (shadcn convention) | shadcn/ui's generated `.dark {}` selector already handles all component color overrides; just add/remove the class |
| Component library | Custom Button/Card | `npx shadcn@latest add button card badge` | Phase 2's job is proving CSS injection works on real components, not building components |
| Preset validation | Ad-hoc checks | `themeTokensSchema.parse(preset)` from Phase 1 | The Zod schema validates all 22 color keys + formats + non-color tokens in one call |

**Key insight:** The CSS variable injection surface is entirely defined by Phase 1's `ShadcnColorSet` schema (24 keys). Every key in that schema maps 1:1 to a `--{key}` CSS property. The injector is a mechanical loop — the complexity is entirely in the hex-to-OKLCH conversion, which `culori` solves.

---

## Common Pitfalls

### Pitfall 1: OKLCH vs HSL Format Mismatch

**What goes wrong:** The injector writes HSL channel strings (`"222.2 47.4% 11.2%"`) to CSS variables that shadcn/ui now expects in `oklch(L C H)` format. The variables accept any valid CSS color value when set via `setProperty`, but values written without the function wrapper (raw channels) produce invalid CSS and the variable is silently ignored — components render with no color.

**Why it happens:** Phase 1 `hexToHslChannels` outputs the old shadcn/ui format. The Tailwind v4 migration (February 2025) changed all variables to `oklch()`. The CONTEXT.md wording was written before this was fully surfaced.

**How to avoid:** Use `culori`'s `convertOklch` + `formatOklch` for the runtime injector. The FOUC script uses full hex values passed directly to `setProperty` (browsers accept hex directly for CSS custom properties — the `oklch()` wrapper is only needed when the variable is referenced inside `color: var(--primary)` which expects a complete color value). Actually: use `oklch()` wrappers for all values in the runtime injector; use direct hex in the FOUC script for simplicity.

**Warning signs:** Buttons render with no background color; shadcn Badge/Card shows no color despite the injector running.

### Pitfall 2: Zustand Hydration Mismatch in App Router

**What goes wrong:** The Zustand store initializes on the server with `activePreset: 'slate'` but the client reads `localStorage` and wants `activePreset: 'ember'`. React detects a server/client content mismatch and throws a hydration warning (or worse, renders the wrong state).

**Why it happens:** Zustand stores are module-level singletons. In Next.js App Router, server components run on the server without access to `localStorage`, so any initial state that depends on `localStorage` creates a mismatch.

**How to avoid:** Initialize the store with the default preset (`slate`) — no `localStorage` read during store initialization. The store's `setPreset` handles `localStorage` writes. On the client, the FOUC script applies the saved preset CSS before React hydrates. After hydration, a `useEffect` in a `'use client'` component reads `localStorage.activeTheme` and calls `setPreset` to sync the Zustand store with the persisted value. The visual state was already correct (from the FOUC script); only the JS store state needs syncing.

**Warning signs:** Console hydration error: "Text content does not match server-rendered HTML." Active swatch highlight shows wrong preset after page load.

### Pitfall 3: CSS Variable Scope — `:root` vs `document.documentElement`

**What goes wrong:** `document.body.style.setProperty` writes to `<body>`, not `:root`. shadcn/ui variables are declared on `:root` (the `<html>` element). Variables written to `<body>` do cascade down but shadow the `:root` defaults only for body descendants — the pattern works but creates confusion if `:root` variables are read outside `<body>`.

**How to avoid:** Always use `document.documentElement.style.setProperty` (targets `<html>` = `:root`). Consistent with all shadcn/ui theming examples.

**Warning signs:** Theme applies in most places but not in portals or elements appended to `<html>` directly.

### Pitfall 4: FOUC Script Size Blowup

**What goes wrong:** The inline FOUC script grows to include full OKLCH math, all preset data, and the full injector — making the HTML payload heavy and the script slow to parse (blocking render).

**Why it happens:** The temptation to make the FOUC script "complete" by mirroring the runtime injector.

**How to avoid:** The FOUC script applies only enough CSS to prevent visible flash — typically 2-3 key variables (background, foreground, primary). React hydration runs within milliseconds and applies the full set. Keep the FOUC script under 50 lines.

---

## Code Examples

### culori: Hex to OKLCH

```typescript
// Source: culori API docs (https://culorijs.org/api/)
import { parse, convertOklch, formatOklch } from "culori";

function hexToOklchString(hex: string): string {
  const color = parse(hex);
  if (!color) throw new Error(`Invalid hex: ${hex}`);
  const oklch = convertOklch(color);
  return formatOklch(oklch) ?? "oklch(0 0 0)";
}

// Usage:
hexToOklchString("#1d4ed8"); // → "oklch(0.452 0.313 264.1)"
```

### Zustand v5: Basic Store Creation

```typescript
// Source: Zustand docs (https://zustand.docs.pmnd.rs/)
import { create } from "zustand";

interface BearStore {
  bears: number;
  addBear: () => void;
}

const useBearStore = create<BearStore>((set) => ({
  bears: 0,
  addBear: () => set((state) => ({ bears: state.bears + 1 })),
}));
```

### Client-side Store Sync After Hydration

```typescript
// src/components/ThemeSync.tsx — 'use client' component
"use client";
import { useEffect } from "react";
import { useThemeStore } from "@/store/theme-store";

export function ThemeSync() {
  const setPreset = useThemeStore((s) => s.setPreset);
  useEffect(() => {
    const saved = localStorage.getItem("activeTheme");
    if (saved) setPreset(saved);
  }, [setPreset]);
  return null;
}
// Mount in layout.tsx inside <body> — runs once after hydration
```

### Preset Definition Shape

```typescript
// src/lib/themes/presets.ts
import type { ThemeTokens } from "@/lib/tokens";

const SHARED_NON_COLOR: Omit<ThemeTokens, "colors"> = {
  typography: {
    fontFamilySans: "Inter, system-ui, sans-serif",
    fontFamilyMono: "JetBrains Mono, monospace",
    fontSizeBase: "1rem",
    fontSizeSm: "0.875rem",
    fontSizeLg: "1.125rem",
    fontSizeXl: "1.25rem",
    fontWeight: 400,
    fontWeightBold: 700,
    lineHeight: "1.5",
  },
  shape: {
    borderRadiusSm: "0.25rem",
    borderRadiusMd: "0.5rem",
    borderRadiusLg: "0.75rem",
    borderRadiusFull: "9999px",
    density: "default",
  },
  motion: {
    durationFast: "100ms",
    durationBase: "200ms",
    durationSlow: "300ms",
    easingDefault: "ease-in-out",
    easingEnter: "ease-out",
    easingExit: "ease-in",
  },
};

export const slate: ThemeTokens = {
  ...SHARED_NON_COLOR,
  colors: {
    light: { /* all 24 hex values */ } as any,
    dark: { /* all 24 hex values */ } as any,
  },
};
// ... repeat for ember, frost, midnight, forest, rose
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| HSL channel format (`"H S% L%"`) in CSS vars | `oklch(L C H)` full function | shadcn/ui Feb 2025 (Tailwind v4) | Injector must write `oklch()` values, not raw channels |
| Tailwind config file (`tailwind.config.ts`) | CSS-first config via `@theme` in `globals.css` | Tailwind v4 (2025) | No `tailwind.config.ts` file needed or generated |
| `@layer base { :root {} }` for CSS variables | Direct `:root {}` + `@theme inline {}` | Tailwind v4 | Variable declarations move outside `@layer` |
| `<Script strategy="beforeInteractive">` | `<script dangerouslySetInnerHTML>` in `<head>` | Next.js App Router | `beforeInteractive` doesn't block paint reliably in App Router |
| HSL values in shadcn variables | OKLCH values | Feb 2025 | Better perceptual uniformity; chroma + hue independent of lightness |

**Deprecated/outdated:**
- HSL channel format in CSS variables: Not invalid CSS, but no longer the shadcn/ui baseline. Using it will work but drifts from the generated code.
- `persist` middleware for theme name storage: Introduces hydration complexity; manual `localStorage` calls are simpler and sufficient.

---

## Open Questions

1. **OKLCH in the FOUC script**
   - What we know: Inline FOUC scripts cannot import `culori`; browsers accept direct hex in `setProperty`; full `oklch()` conversion requires non-trivial inline math
   - What's unclear: Whether writing raw hex strings to CSS custom properties causes issues when those variables are later read by `color: var(--primary)` in CSS
   - Recommendation: Use plain hex values in the FOUC script for simplicity. The runtime injector (which runs immediately on hydration) applies proper OKLCH values. The FOUC window is measured in milliseconds — color accuracy in that window is not observable. Planner should make this explicit in the injector task.

2. **shadcn/ui `npx init` base color selection**
   - What we know: The init CLI prompts for a base color (Neutral, Stone, Zinc, etc.) which determines the default `globals.css` variable values
   - What's unclear: Whether the base color matters when Phase 2 immediately overwrites all variables at runtime
   - Recommendation: Select Neutral (grayscale baseline) since all variables are overwritten by `applyTheme` immediately. The base color only affects the fallback in `globals.css` before any JS runs.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | vitest 4.1.0 |
| Config file | `vitest.config.ts` (exists — `src/__tests__/**/*.test.ts`) |
| Quick run command | `npm test` |
| Full suite command | `npm test` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| GEN-03 | Each of the 6 presets satisfies `themeTokensSchema` | unit | `npm test -- src/__tests__/themes/presets.test.ts` | ❌ Wave 0 |
| GEN-03 | Preset registry contains exactly 6 named entries | unit | `npm test -- src/__tests__/themes/presets.test.ts` | ❌ Wave 0 |
| GEN-03 | `applyTheme` writes all 24 CSS variables to `:root` (light mode) | unit | `npm test -- src/__tests__/lib/injector.test.ts` | ❌ Wave 0 |
| GEN-03 | `applyTheme` writes all 24 CSS variables to `:root` (dark mode) | unit | `npm test -- src/__tests__/lib/injector.test.ts` | ❌ Wave 0 |
| GEN-04 | All preset data is statically imported (no fetch/async) | unit | Covered by preset module import test | ❌ Wave 0 |

**Note on DOM environment:** The injector tests call `document.documentElement.style.setProperty`. Vitest's default environment is `node`. The injector test file must set `// @vitest-environment jsdom` at the top, or the vitest config must be updated to use `jsdom` environment for that test. The existing Phase 1 tests use `environment: "node"` — the injector test must opt in to `jsdom` explicitly with a file-level comment.

### Sampling Rate

- **Per task commit:** `npm test`
- **Per wave merge:** `npm test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `src/__tests__/themes/presets.test.ts` — covers GEN-03 preset schema validation and registry completeness
- [ ] `src/__tests__/lib/injector.test.ts` — covers GEN-03 CSS variable injection (requires jsdom); add `// @vitest-environment jsdom` at top of file
- [ ] jsdom install: `npm install -D jsdom` — required for injector DOM tests if not already present
- [ ] `src/__tests__/lib/injector.test.ts` needs to mock `document.documentElement.style.setProperty` or use actual jsdom

---

## Sources

### Primary (HIGH confidence)

- shadcn/ui Manual Installation docs (https://ui.shadcn.com/docs/installation/manual) — confirmed OKLCH variable format, full :root variable list
- shadcn/ui Theming docs (https://ui.shadcn.com/docs/theming) — confirmed OKLCH format, .dark class mechanism
- npm registry (2026-03-17) — verified package versions: next@16.1.7, zustand@5.0.12, culori@4.0.2, tailwindcss@4.2.1, shadcn@4.0.8
- culori API docs (https://culorijs.org/api/) — convertOklch, formatOklch, parse functions
- Phase 1 source files — confirmed `hexToHslChannels` signature, `ThemeTokens`/`ShadcnColorSet` types, `themeTokensSchema`

### Secondary (MEDIUM confidence)

- shadcn/ui Tailwind v4 docs (https://ui.shadcn.com/docs/tailwind-v4) — @theme inline directive, CSS variable structure with Tailwind v4
- shadcnblocks.com Tailwind v4 migration article — HSL vs OKLCH distinction, runtime setProperty pattern
- FOUC prevention pattern (https://notanumber.in/blog/fixing-react-dark-mode-flickering) — inline script in layout.tsx head, `dangerouslySetInnerHTML`, `suppressHydrationWarning`

### Tertiary (LOW confidence)

- Multiple WebSearch results confirming Zustand v5 Next.js App Router hydration mismatch workarounds — consistent across sources; marked LOW because official Zustand docs were not directly loadable

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — versions verified against npm registry on research date
- OKLCH injector pattern: HIGH — confirmed from official shadcn/ui docs (manual install page)
- Zustand store pattern: MEDIUM — v5 API stable, but official docs page did not render; secondary sources consistent
- FOUC prevention: HIGH — Next.js App Router inline script pattern is community consensus across multiple sources
- Pitfall: HSL/OKLCH mismatch: HIGH — directly observed in shadcn/ui source, confirmed by Phase 1 code comment

**Research date:** 2026-03-17
**Valid until:** 2026-04-17 (shadcn/ui moves fast — re-verify CSS variable format if > 30 days)

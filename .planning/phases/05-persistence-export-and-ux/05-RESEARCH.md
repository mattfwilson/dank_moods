# Phase 5: Persistence, Export, and UX - Research

**Researched:** 2026-03-20
**Domain:** Client-side persistence, design token export formats, keyboard shortcuts, URL state encoding
**Confidence:** HIGH

## Summary

Phase 5 is entirely client-side -- no new API routes, no backend persistence. The work divides into four domains: (1) Zustand store extensions with manual localStorage persistence for saved themes and history, (2) three export format generators (CSS variables, Tailwind v4 @theme block, W3C DTCG JSON), (3) URL sharing via base64-encoded query parameters with Next.js useSearchParams, and (4) a global spacebar shortcut with proper focus-guard logic.

The existing codebase already has the critical primitives: `ThemeTokens` schema with Zod validation, `applyTheme()` for restoring any token set, and the manual localStorage pattern established in Phase 2. The export generators are pure functions that transform `ThemeTokens` to output strings/objects -- no external libraries required. The main integration risk is the useSearchParams Suspense boundary requirement and ensuring the spacebar shortcut does not interfere with form inputs or button activation.

**Primary recommendation:** Build export formatters as pure utility functions in `src/lib/export/`, extend the Zustand store with saved themes + history arrays, and use a dedicated `ThemeUrlLoader` client component wrapped in Suspense for URL param decoding.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Saved themes live in a panel below the CanvasTabs area (not integrated into the swatch strip, not a drawer)
- Two distinct sections stacked vertically: Saved Themes (named, user-saved) and History (auto-logged)
- History is a separate section below Saved Themes (not tab-based)
- "Save theme" button lives near the PromptPanel (below the narrative text)
- Clicking save reveals inline name input field (no modal)
- All LLM generations auto-logged to history; each entry shows color swatch + timestamp
- History persists in localStorage across sessions
- Export actions live on each theme card (saved themes, history entries, and Generated swatch)
- Each card has expand/popover with: CSS copy, Tailwind download, JSON download, Share URL
- Export NOT available on preset swatches
- URL sharing: `?theme=<base64-encoded ThemeTokens JSON>` -- no theme name in URL
- On page load: decode and apply token set (no LLM call)
- Spacebar triggers regeneration when activeElement is not input/textarea/contenteditable/button
- Spacebar is no-op if prompt is empty AND no generated theme exists

### Claude's Discretion
- Exact card popover UI component (shadcn Popover vs hover reveal vs always-visible)
- localStorage schema for saved themes and history (key names, serialization format)
- Maximum history entries retained (e.g., 50 most recent)
- Visual treatment of Saved Themes and History sections
- How to handle malformed `?theme=` URL params (silent fallback to default)
- File naming for downloads

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| MGT-01 | User can save any theme with a name for future reference | Zustand store extension with `savedThemes` array + manual localStorage persistence pattern |
| MGT-02 | User can return to a saved theme and see it re-applied to all preview canvases | `applyTheme(tokens, mode)` already exists; store action restores and calls injector |
| MGT-03 | User can browse a prompt history timeline showing past generations and restore any previous theme | Zustand `history` array with auto-append on generation; capped at 50 entries; localStorage persistence |
| EXP-01 | User can copy a CSS variables block for any theme | Pure function: ThemeTokens -> `:root { --name: value; }` string; clipboard API with textarea fallback |
| EXP-02 | User can export a Tailwind config extend block | Pure function: ThemeTokens -> Tailwind v4 `@theme { --color-*: value; }` CSS block as downloadable file |
| EXP-03 | User can export a Style Dictionary JSON file (W3C design token format) | Pure function: ThemeTokens -> W3C DTCG JSON with `$value`/`$type` properties |
| UX-01 | Spacebar keyboard shortcut to regenerate | Global keydown listener in custom hook with focus-guard checks |
| UX-02 | Share theme via URL (token set as query param) | base64 encode/decode + ThemeUrlLoader with useSearchParams wrapped in Suspense |
</phase_requirements>

## Standard Stack

### Core (Already Installed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| zustand | ^5.0.12 | State management for saved themes + history | Already used; extend existing store |
| zod | ^4.3.6 | Validate URL-decoded theme tokens | Already used; `themeTokensSchema.parse()` |
| next | ^16.1.7 | useSearchParams for URL param reading | Already used; App Router pattern |
| lucide-react | ^0.577.0 | Icons for export actions (Copy, Download, Link, Check, Trash2) | Already used |
| radix-ui | ^1.4.3 | Popover, Tooltip primitives via shadcn | Already used |

### New shadcn Components Needed
| Component | Source | Purpose |
|-----------|--------|---------|
| Popover | shadcn registry | ExportPopover per-card export actions |
| Input | shadcn registry | Theme name inline input in SaveThemeButton |
| Tooltip | shadcn registry | Icon-only button labels |

### No New npm Packages Required

All export format generation is implementable with pure functions -- no Style Dictionary library needed. The W3C DTCG JSON format is a simple JSON structure that can be hand-built from `ThemeTokens`. Tailwind v4 export is a CSS text file. CSS variables export is string concatenation.

**Installation (shadcn components only):**
```bash
npx shadcn@latest add popover input tooltip
```

## Architecture Patterns

### Recommended Project Structure
```
src/
  lib/
    export/
      css-variables.ts      # ThemeTokens -> CSS :root block string
      tailwind-theme.ts     # ThemeTokens -> Tailwind v4 @theme CSS block
      style-dictionary.ts   # ThemeTokens -> W3C DTCG JSON object
      download.ts           # Utility: trigger file download from string/object
      clipboard.ts          # Utility: clipboard write with textarea fallback
      index.ts              # Barrel export
  store/
    theme-store.ts          # Extended with savedThemes, history, save/delete/restore actions
  hooks/
    use-spacebar-shortcut.ts  # Global keydown listener hook
  components/
    theme-browser/
      SaveThemeButton.tsx     # Button + inline name input
      SavedThemesPanel.tsx    # List of saved theme cards
      HistoryPanel.tsx        # Horizontal scrollable history strip
      ExportPopover.tsx       # Per-card popover with 4 action buttons
    ThemeUrlLoader.tsx        # Client component: reads ?theme= on mount
```

### Pattern 1: Manual localStorage Persistence (Established)
**What:** Read/write localStorage directly in Zustand store actions, never use Zustand persist middleware
**When to use:** All persistence in this project (avoids SSR hydration mismatch)
**Example:**
```typescript
// Established pattern from Phase 2
saveTheme: (name: string) => {
  const { generatedTheme, generatedNarrative, savedThemes } = get();
  if (!generatedTheme) return;
  const entry = { id: crypto.randomUUID(), name, tokens: generatedTheme, narrative: generatedNarrative, savedAt: Date.now() };
  const updated = [...savedThemes, entry];
  set({ savedThemes: updated });
  localStorage.setItem("savedThemes", JSON.stringify(updated));
},
```

### Pattern 2: Pure Export Formatter Functions
**What:** Each export format is a pure function: `ThemeTokens -> string | object`
**When to use:** All three export formats (CSS, Tailwind, Style Dictionary)
**Example:**
```typescript
// src/lib/export/css-variables.ts
export function formatCssVariables(tokens: ThemeTokens, mode: "light" | "dark"): string {
  const colors = mode === "dark" ? tokens.colors.dark : tokens.colors.light;
  const lines = Object.entries(colors).map(([key, value]) => `  --${key}: ${value};`);
  return `:root {\n${lines.join("\n")}\n}`;
}
```

### Pattern 3: Suspense-Wrapped URL Param Reader
**What:** Dedicated client component that reads `useSearchParams()`, wrapped in `<Suspense>` at usage site
**When to use:** ThemeUrlLoader -- prevents entire page from being de-opted to CSR
**Example:**
```typescript
// src/components/ThemeUrlLoader.tsx
"use client";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { themeTokensSchema } from "@/lib/tokens";
import { useThemeStore } from "@/store/theme-store";

export function ThemeUrlLoader() {
  const searchParams = useSearchParams();
  const setGeneratedTheme = useThemeStore((s) => s.setGeneratedTheme);

  useEffect(() => {
    const encoded = searchParams.get("theme");
    if (!encoded) return;
    try {
      const json = JSON.parse(atob(encoded));
      const tokens = themeTokensSchema.parse(json);
      setGeneratedTheme(tokens, "Shared theme");
    } catch {
      // Silently ignore malformed params
    }
  }, [searchParams, setGeneratedTheme]);

  return null;
}

// In layout.tsx or page.tsx:
// <Suspense><ThemeUrlLoader /></Suspense>
```

### Anti-Patterns to Avoid
- **Zustand persist middleware:** Causes SSR hydration mismatch in Next.js App Router. Use manual localStorage read/write.
- **Storing full ThemeTokens in URL hash:** Hash fragments are not sent to the server and have browser-specific length limits. Use query params with base64.
- **Using Style Dictionary as a runtime dependency:** Style Dictionary is a build tool (50KB+). The W3C DTCG format is just JSON -- build it with a pure function.
- **Putting useSearchParams in a Server Component:** Will error. Must be in a "use client" component wrapped in Suspense.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Popover positioning | Custom absolute-positioned div | shadcn Popover (Radix) | Focus trapping, escape handling, collision detection |
| Tooltip on hover | onMouseEnter/onMouseLeave handlers | shadcn Tooltip (Radix) | Accessibility, delay handling, portal rendering |
| File download trigger | Complex blob/anchor workarounds | Simple `URL.createObjectURL` + `<a>` click | Standard browser pattern; 5 lines of code |
| UUID generation | Custom ID function | `crypto.randomUUID()` | Browser-native, cryptographically random |
| Relative timestamps | Custom date math | Simple formatter function (see below) | Only need "Xm ago", "Xh ago", "Yesterday" -- no library needed |

**Key insight:** All export formats are string/JSON construction -- no transformation libraries needed. The ThemeTokens schema IS the source of truth and the export functions just reshape it.

## Common Pitfalls

### Pitfall 1: useSearchParams Without Suspense Boundary
**What goes wrong:** Next.js build fails or entire page de-opts to client-side rendering
**Why it happens:** useSearchParams triggers client-side rendering during static generation; Next.js requires a Suspense boundary to limit the CSR scope
**How to avoid:** Create a dedicated `ThemeUrlLoader` client component and wrap it in `<Suspense>` where rendered (in page.tsx or layout.tsx)
**Warning signs:** Build error "Missing Suspense boundary with useSearchParams"

### Pitfall 2: btoa() Fails on Unicode Characters
**What goes wrong:** `btoa(JSON.stringify(tokens))` throws if any token value contains non-Latin1 characters (unlikely with hex colors, but possible with font family names containing accents)
**Why it happens:** `btoa()` only handles characters in the Latin1 range (code points 0-255)
**How to avoid:** Use the safe encoding pattern: `btoa(unescape(encodeURIComponent(json)))` for encode, `decodeURIComponent(escape(atob(encoded)))` for decode. Or simpler: since ThemeTokens only contains ASCII hex colors and standard font names, plain btoa/atob is safe for this schema.
**Warning signs:** "InvalidCharacterError" thrown by btoa()

### Pitfall 3: Spacebar Fires While Typing in Input
**What goes wrong:** User types a space in the prompt textarea and it triggers theme regeneration
**Why it happens:** Global keydown listener not checking activeElement properly
**How to avoid:** Check `document.activeElement?.tagName` against `INPUT`, `TEXTAREA`, `SELECT` and check `contenteditable` attribute. Also suppress when activeElement is a `BUTTON` (native spacebar activates buttons).
**Warning signs:** Regeneration triggers during text input

### Pitfall 4: localStorage Quota Exceeded
**What goes wrong:** Saving themes or history fails silently when localStorage is full (~5MB limit)
**Why it happens:** Each ThemeTokens object is ~3-4KB JSON; 50 history entries + saved themes can approach limits on some browsers
**How to avoid:** Wrap `localStorage.setItem` in try/catch. Cap history at 50 entries and evict oldest. Consider not storing the full narrative in history entries if space is tight.
**Warning signs:** `QuotaExceededError` in console

### Pitfall 5: Stale Closure in Spacebar Handler
**What goes wrong:** Spacebar shortcut fires `handleGenerate` but uses stale prompt value from initial render
**Why it happens:** useEffect closure captures initial state; not updated when prompt changes
**How to avoid:** Use a ref to hold the current generate function, or access store state directly in the handler rather than through component state
**Warning signs:** Spacebar generates with empty prompt or old prompt text

## Code Examples

### CSS Variables Export (EXP-01)
```typescript
// src/lib/export/css-variables.ts
import type { ThemeTokens } from "@/lib/tokens";

export function formatCssVariables(tokens: ThemeTokens, mode: "light" | "dark"): string {
  const colors = mode === "dark" ? tokens.colors.dark : tokens.colors.light;
  const lines: string[] = [];
  for (const [key, value] of Object.entries(colors)) {
    lines.push(`  --${key}: ${value};`);
  }
  return `:root {\n${lines.join("\n")}\n}`;
}
```

### Tailwind v4 Theme Export (EXP-02)
```typescript
// src/lib/export/tailwind-theme.ts
// Tailwind v4 uses CSS-first config with @theme directive, NOT tailwind.config.js
// Export as a CSS file that users add to their project
import type { ThemeTokens } from "@/lib/tokens";

export function formatTailwindTheme(tokens: ThemeTokens, mode: "light" | "dark"): string {
  const colors = mode === "dark" ? tokens.colors.dark : tokens.colors.light;
  const lines: string[] = [];
  for (const [key, value] of Object.entries(colors)) {
    lines.push(`  --color-${key}: ${value};`);
  }
  return `@theme {\n${lines.join("\n")}\n}`;
}
```

**Important note on Tailwind v4:** This project uses Tailwind v4 which has a CSS-first configuration via `@theme` blocks, NOT the old `tailwind.config.js` approach. However, the requirement says "Tailwind config extend block" -- the export should produce a format that is useful to consumers regardless of their Tailwind version. A `tailwind.config.js` with `theme.extend.colors` is more universally compatible (works with v3 AND v4 via `@config`). Recommend exporting BOTH the `@theme` CSS block AND a `module.exports = { theme: { extend: { colors: { ... } } } }` JS file, OR just the JS file since it is backward/forward compatible.

**Recommendation:** Export as `module.exports` JS config (universally usable) since requirement explicitly says "Tailwind config extend block." The v3-style JS config still works in v4 via `@config` directive.

### W3C DTCG Style Dictionary JSON Export (EXP-03)
```typescript
// src/lib/export/style-dictionary.ts
// W3C Design Tokens Community Group format (2025.10 spec)
import type { ThemeTokens } from "@/lib/tokens";

interface DTCGToken {
  $type: string;
  $value: string | number | string[];
}

interface DTCGGroup {
  [key: string]: DTCGToken | DTCGGroup;
}

export function formatStyleDictionary(tokens: ThemeTokens, mode: "light" | "dark"): DTCGGroup {
  const colors = mode === "dark" ? tokens.colors.dark : tokens.colors.light;

  const colorTokens: DTCGGroup = {};
  for (const [key, value] of Object.entries(colors)) {
    colorTokens[key] = { $type: "color", $value: value };
  }

  return {
    color: colorTokens,
    typography: {
      fontFamilySans:  { $type: "fontFamily", $value: [tokens.typography.fontFamilySans] },
      fontFamilyMono:  { $type: "fontFamily", $value: [tokens.typography.fontFamilyMono] },
      fontSizeBase:    { $type: "dimension",  $value: tokens.typography.fontSizeBase },
      fontSizeSm:      { $type: "dimension",  $value: tokens.typography.fontSizeSm },
      fontSizeLg:      { $type: "dimension",  $value: tokens.typography.fontSizeLg },
      fontSizeXl:      { $type: "dimension",  $value: tokens.typography.fontSizeXl },
      fontWeight:      { $type: "fontWeight", $value: tokens.typography.fontWeight },
      fontWeightBold:  { $type: "fontWeight", $value: tokens.typography.fontWeightBold },
      lineHeight:      { $type: "number",     $value: tokens.typography.lineHeight },
    },
    shape: {
      borderRadiusSm:   { $type: "dimension", $value: tokens.shape.borderRadiusSm },
      borderRadiusMd:   { $type: "dimension", $value: tokens.shape.borderRadiusMd },
      borderRadiusLg:   { $type: "dimension", $value: tokens.shape.borderRadiusLg },
      borderRadiusFull: { $type: "dimension", $value: tokens.shape.borderRadiusFull },
    },
    motion: {
      durationFast:   { $type: "duration",    $value: tokens.motion.durationFast },
      durationBase:   { $type: "duration",    $value: tokens.motion.durationBase },
      durationSlow:   { $type: "duration",    $value: tokens.motion.durationSlow },
      easingDefault:  { $type: "cubicBezier", $value: tokens.motion.easingDefault },
      easingEnter:    { $type: "cubicBezier", $value: tokens.motion.easingEnter },
      easingExit:     { $type: "cubicBezier", $value: tokens.motion.easingExit },
    },
  };
}
```

### File Download Utility
```typescript
// src/lib/export/download.ts
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
```

### Clipboard with Fallback
```typescript
// src/lib/export/clipboard.ts
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback: create textarea, select, execCommand
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  }
}
```

### Spacebar Shortcut Hook
```typescript
// src/hooks/use-spacebar-shortcut.ts
"use client";
import { useEffect, useRef } from "react";

export function useSpacebarShortcut(onTrigger: () => void, enabled: boolean) {
  const triggerRef = useRef(onTrigger);
  triggerRef.current = onTrigger;

  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key !== " ") return;
      const el = document.activeElement;
      if (!el) return;
      const tag = el.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || tag === "button") return;
      if (el.hasAttribute("contenteditable")) return;
      e.preventDefault();
      triggerRef.current();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [enabled]);
}
```

### Relative Timestamp Formatter
```typescript
// No library needed -- simple function
export function relativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}
```

### Store Extension Shape
```typescript
// Added to ThemeStore interface
interface SavedTheme {
  id: string;            // crypto.randomUUID()
  name: string;          // user-provided name
  tokens: ThemeTokens;   // full token set
  narrative: string | null;
  savedAt: number;       // Date.now() timestamp
}

interface HistoryEntry {
  id: string;
  tokens: ThemeTokens;
  narrative: string | null;
  createdAt: number;     // Date.now() timestamp
}

// Store additions
savedThemes: SavedTheme[];
history: HistoryEntry[];
saveTheme: (name: string) => void;
deleteTheme: (id: string) => void;
restoreSavedTheme: (id: string) => void;
addToHistory: (tokens: ThemeTokens, narrative: string | null) => void;
restoreFromHistory: (id: string) => void;
loadPersistedData: () => void;  // Called once on mount to hydrate from localStorage
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| tailwind.config.js (v3) | @theme CSS block (v4) | Tailwind v4, Jan 2025 | Export should produce JS config for universal compatibility; note in download that v4 users can use @config directive |
| Style Dictionary v3 (custom format) | W3C DTCG format with $value/$type | DTCG spec 2025.10, Oct 2025 | Use $-prefixed properties; $type at group level where possible |
| Custom Base64 libraries | Native btoa/atob | Always available | No library needed; handle Unicode edge case if needed |

**Deprecated/outdated:**
- `document.execCommand("copy")`: Deprecated but still needed as fallback when `navigator.clipboard` is unavailable (e.g., non-HTTPS localhost in some browsers)
- Tailwind v3 `tailwind.config.js` `theme.extend`: Still works in v4 via `@config` directive, so exporting this format is fine

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest ^4.1.0 |
| Config file | vitest.config.ts |
| Quick run command | `npx vitest run --reporter=verbose` |
| Full suite command | `npx vitest run` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| MGT-01 | saveTheme adds to savedThemes array and persists to localStorage | unit | `npx vitest run src/__tests__/persistence/store-persistence.test.ts -x` | Wave 0 |
| MGT-02 | restoreSavedTheme calls applyTheme with correct tokens | unit | `npx vitest run src/__tests__/persistence/store-persistence.test.ts -x` | Wave 0 |
| MGT-03 | addToHistory auto-appends entries, caps at 50, persists | unit | `npx vitest run src/__tests__/persistence/store-persistence.test.ts -x` | Wave 0 |
| EXP-01 | formatCssVariables produces valid :root block | unit | `npx vitest run src/__tests__/export/css-variables.test.ts -x` | Wave 0 |
| EXP-02 | formatTailwindConfig produces valid extend block | unit | `npx vitest run src/__tests__/export/tailwind-theme.test.ts -x` | Wave 0 |
| EXP-03 | formatStyleDictionary produces W3C DTCG JSON | unit | `npx vitest run src/__tests__/export/style-dictionary.test.ts -x` | Wave 0 |
| UX-01 | Spacebar handler fires only when not focused on input/textarea/button | unit | `npx vitest run src/__tests__/ux/spacebar-shortcut.test.ts -x` | Wave 0 |
| UX-02 | Base64 encode/decode roundtrip + validation | unit | `npx vitest run src/__tests__/ux/url-sharing.test.ts -x` | Wave 0 |

### Sampling Rate
- **Per task commit:** `npx vitest run --reporter=verbose`
- **Per wave merge:** `npx vitest run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/__tests__/persistence/store-persistence.test.ts` -- covers MGT-01, MGT-02, MGT-03
- [ ] `src/__tests__/export/css-variables.test.ts` -- covers EXP-01
- [ ] `src/__tests__/export/tailwind-theme.test.ts` -- covers EXP-02
- [ ] `src/__tests__/export/style-dictionary.test.ts` -- covers EXP-03
- [ ] `src/__tests__/ux/spacebar-shortcut.test.ts` -- covers UX-01
- [ ] `src/__tests__/ux/url-sharing.test.ts` -- covers UX-02

## Open Questions

1. **Tailwind export: JS config vs CSS @theme block?**
   - What we know: Requirement says "Tailwind config extend block." Project uses Tailwind v4 which prefers CSS @theme. But a JS `module.exports` config is universally consumable (v3 and v4 via @config).
   - What's unclear: Whether the export should target v3 consumers, v4 consumers, or both
   - Recommendation: Export as JS `module.exports` config since the requirement explicitly says "Tailwind config extend block" -- this matches v3 format and works in v4 via `@config` directive. Add a comment in the downloaded file noting v4 @config usage.

2. **CSS variables export: include typography/shape/motion or just colors?**
   - What we know: The requirement says "CSS variables block (:root with custom properties)" -- the injector currently only sets color CSS vars, not typography/shape/motion
   - What's unclear: Whether users would expect non-color tokens in the CSS export
   - Recommendation: Export colors only (matches what the app actually injects via `applyTheme`). Typography/shape/motion are better consumed via the Style Dictionary JSON export.

3. **Base64 URL length limits**
   - What we know: A full ThemeTokens JSON is ~3-4KB. Base64 inflates by ~33%, yielding ~4-5KB. URL length limit is technically unlimited in the spec but browsers cap at ~2,048 (IE) to ~65,535 (Chrome) characters.
   - What's unclear: Whether 4-5KB base64 in a query param causes issues with any target browser
   - Recommendation: 4-5KB is well within modern browser limits (Chrome, Firefox, Safari all support 65K+). Safe to proceed with base64 query param.

## Sources

### Primary (HIGH confidence)
- Project source code: `src/store/theme-store.ts`, `src/lib/tokens/schema.ts`, `src/lib/injector.ts` -- existing patterns and types
- W3C DTCG Specification 2025.10 (https://www.designtokens.org/tr/drafts/format/) -- $value/$type format
- Next.js docs: useSearchParams requires Suspense boundary (https://nextjs.org/docs/messages/missing-suspense-with-csr-bailout)
- MDN: btoa() and Unicode handling (https://developer.mozilla.org/en-US/docs/Web/API/Window/btoa)

### Secondary (MEDIUM confidence)
- Tailwind v4 @theme block documentation (https://tailwindcss.com/docs/theme) -- CSS-first config pattern
- Style Dictionary DTCG utilities (https://styledictionary.com/info/dtcg/) -- W3C format alignment

### Tertiary (LOW confidence)
- None -- all findings verified against primary sources

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no new dependencies needed; all existing libraries suffice
- Architecture: HIGH - export functions are pure; store extension follows established Phase 2 pattern
- Pitfalls: HIGH - useSearchParams/Suspense is well-documented; spacebar focus guards are standard DOM API
- Export formats: MEDIUM - W3C DTCG spec is stable (2025.10) but exact property mapping for easing/duration values needs validation during implementation

**Research date:** 2026-03-20
**Valid until:** 2026-04-20 (stable domain -- no fast-moving dependencies)

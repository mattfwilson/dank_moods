# Phase 3: Preview Canvases — Research

**Researched:** 2026-03-17
**Domain:** React component authoring, CSS variable cascade, shadcn/ui, Next.js App Router
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**App shell & layout restructure**
- Single-page, stacked layout: swatch strip + light/dark toggle remain at the top (existing ThemeBrowser header), followed by canvas tabs, followed by canvas content
- No new routes — the entire experience stays on `/`
- The current `ThemePreview` component (buttons/badge/card snippet) is **removed entirely** — the new canvases replace it
- Canvas tabs use plain text labels: "Landing Page" and "Admin Panel"

**Canvas presentation**
- Full-width, no device frame or chrome — canvas content fills the full app width below the tabs
- Naturally scrollable — canvas sections flow down the page with no height constraints or internal scroll
- No border/shadow box around the canvas — it reads as an actual page section, not a preview widget

**Landing page canvas content**
- Real-looking English copy (not lorem ipsum) — product name, tagline, feature names, CTA text
- Sections: top navigation bar, hero (headline + subline + two CTA buttons), feature highlights row (3 cards), and a simple CTA/footer strip
- Image/illustration areas handled as colored placeholder blocks using theme CSS variables (e.g., `bg-muted`, `bg-accent`) — no real images or SVGs
- Uses shadcn/ui components where they fit naturally (Button, Card, Badge)

**Admin panel canvas content**
- Sections: sidebar navigation (left), main content area with stats cards row + data table
- Data table: ~5 rows, 4-5 columns, static hardcoded data — enough to show table colors, borders, and row contrast under the active theme
- No interactive sorting, filtering, or pagination — purely static display
- Stats cards: 3-4 cards with a metric, label, and subtle trend indicator (just text)
- Uses shadcn/ui Card, Badge; HTML table or shadcn Table component for the data table

**Light/dark toggle**
- Toggle stays where it is — in the ThemeBrowser section with the swatch strip, not moved to the canvas area
- Mode switching is instant via CSS cascade (CSS variable injection only, no React re-render of canvas content)
- No CSS transition on mode switch — snaps immediately per PREV-03 requirement

### Claude's Discretion
- Exact copy text and product name for the landing page canvas
- Exact column names and data for the admin table
- Sidebar navigation items for the admin panel
- Responsive behavior at narrow viewports (mobile is out of scope; just don't break at reasonable desktop widths)

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PREV-01 | Theme is applied live to a landing page canvas (hero section, features, call-to-action, navigation) | CSS variable cascade via `applyTheme` to `:root` — canvas components use Tailwind semantic classes that inherit automatically; no React re-render needed |
| PREV-02 | Theme is applied live to an admin panel canvas (sidebar navigation, stats cards, data table) | Same cascade mechanism; `--sidebar`, `--sidebar-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground` CSS variables are already defined in globals.css for sidebar theming |
| PREV-03 | User can toggle the preview canvas between light and dark mode | `setMode` in Zustand store already calls `applyTheme(preset, mode)` which writes new OKLCH values to `:root` synchronously — instantaneous cascade, no transition classes needed |
</phase_requirements>

---

## Summary

Phase 3 is a pure React component authoring phase. The theming infrastructure is fully operational from Phase 2: `applyTheme` writes OKLCH CSS variables directly to `document.documentElement.style` (bypassing the `.dark` class mechanism in globals.css entirely), and the Zustand store's `setMode` already calls `applyTheme` on every toggle. Canvas components just need to use Tailwind semantic class names (`bg-background`, `text-foreground`, etc.) and they will theme automatically with zero additional wiring.

The work breaks into three concrete deliverables: (1) a `CanvasTabs` component that manages which canvas is visible via React state, (2) a `LandingPageCanvas` component with four sections matching the UI-SPEC exactly, and (3) an `AdminPanelCanvas` component with sidebar + main content layout. One new shadcn component needs installation: `table` (`npx shadcn add table`). The existing `ThemePreview` component is deleted.

The key insight for PREV-03 correctness: the current `setMode` flow already achieves the instant cascade requirement. No `.dark` class is toggled on `<html>` — the injector overwrites `:root` CSS variables synchronously. Canvas components must therefore have **no** `transition` or `duration` utility classes on color-bearing elements, or they will animate on mode change, violating the spec.

**Primary recommendation:** Build three new files (`CanvasTabs.tsx`, `LandingPageCanvas.tsx`, `AdminPanelCanvas.tsx`), delete `ThemePreview.tsx`, and update `ThemeBrowser.tsx` to wire them in.

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React (Next.js App Router) | 15.x (already installed) | Component rendering | Already scaffolded; canvas components are plain React |
| shadcn/ui | Already installed | Button, Card, Badge, Table | Design system components that consume CSS variables |
| Tailwind CSS v4 | Already installed | Utility classes for layout/color | Semantic classes auto-inherit from `:root` CSS variables |
| Zustand | Already installed | `useThemeStore` for `activeMode` | Only needed in `CanvasTabs` to read active mode for the toggle display |
| Lucide React | Already installed (via shadcn) | Icons in feature cards and sidebar nav | Confirmed in components.json |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| shadcn `table` component | To install | Semantic table with Tailwind classes | Admin panel data table — cleaner than raw `<table>` with manual classes |

**Installation (one new package):**
```bash
npx shadcn add table
```

This adds `src/components/ui/table.tsx` with `Table`, `TableHeader`, `TableBody`, `TableHead`, `TableRow`, `TableCell`, `TableCaption` exports.

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| shadcn `Table` | Plain HTML `<table>` | Either works. shadcn Table provides pre-styled cells; HTML table with Tailwind classes is equally valid. UI-SPEC explicitly permits either. shadcn is preferred for consistency with the rest of the stack. |
| React state for tab switching | URL query param | URL adds complexity with no user benefit in Phase 3; plain `useState` is correct here |

---

## Architecture Patterns

### Recommended File Structure (new files only)

```
src/components/
├── theme-browser/
│   ├── ThemeBrowser.tsx          ← MODIFIED: removes ThemePreview, adds CanvasTabs + canvases
│   ├── SwatchCard.tsx            ← UNCHANGED
│   ├── ThemePreview.tsx          ← DELETED
│   ├── CanvasTabs.tsx            ← NEW: tab switcher, reads activeMode from store
│   ├── LandingPageCanvas.tsx     ← NEW: landing page layout (no store reads needed)
│   └── AdminPanelCanvas.tsx      ← NEW: admin panel layout (no store reads needed)
```

### Pattern 1: Client Boundary at CanvasTabs, Not at Canvas Components

**What:** `CanvasTabs.tsx` requires `"use client"` because it uses `useState` for the active tab. `LandingPageCanvas.tsx` and `AdminPanelCanvas.tsx` are pure JSX — static markup only, no hooks, no store reads. They can be plain React components without `"use client"`.

**Why this matters:** The canvases do not read from Zustand. They only consume CSS variables via Tailwind classes which inherit automatically from `:root`. Keeping them as plain components avoids unnecessary client bundle inclusion.

**When to use:** Any component that renders only via CSS variable inheritance (no JS theming logic) can omit `"use client"`.

```tsx
// CanvasTabs.tsx — needs "use client" for useState
"use client";
import { useState } from "react";
import { LandingPageCanvas } from "./LandingPageCanvas";
import { AdminPanelCanvas } from "./AdminPanelCanvas";

export function CanvasTabs() {
  const [activeTab, setActiveTab] = useState<"landing" | "admin">("landing");
  return (
    <div className="w-full">
      {/* tab bar */}
      <div className="flex border-b border-border mt-6">
        <button
          onClick={() => setActiveTab("landing")}
          className={activeTab === "landing"
            ? "px-4 py-2 text-sm font-medium border-b-2 border-primary text-foreground"
            : "px-4 py-2 text-sm font-medium text-muted-foreground"}
        >
          Landing Page
        </button>
        <button
          onClick={() => setActiveTab("admin")}
          className={activeTab === "admin"
            ? "px-4 py-2 text-sm font-medium border-b-2 border-primary text-foreground"
            : "px-4 py-2 text-sm font-medium text-muted-foreground"}
        >
          Admin Panel
        </button>
      </div>
      {/* canvas content */}
      {activeTab === "landing" ? <LandingPageCanvas /> : <AdminPanelCanvas />}
    </div>
  );
}
```

### Pattern 2: CSS Variable Cascade — No React Re-render Required

**What:** `applyTheme` in `src/lib/injector.ts` writes CSS variables directly to `document.documentElement.style` via `setProperty`. This is synchronous and takes effect in the current paint cycle. All Tailwind classes that reference these variables (e.g., `bg-background`, `text-foreground`) update visually without any React re-render.

**How `setMode` works today:**
```ts
// src/store/theme-store.ts (existing)
setMode: (mode: "light" | "dark") => {
  const preset = PRESETS[get().activePreset];
  if (preset) applyTheme(preset, mode);  // synchronous DOM mutation
  localStorage.setItem("activeMode", mode);
  set({ activeMode: mode });             // React state update (triggers re-render of ThemeBrowser)
},
```

The `set({ activeMode: mode })` re-renders `ThemeBrowser` (which hosts the Light/Dark toggle buttons) but NOT the canvas — the canvas components have no store subscriptions. The visual re-theme is purely CSS.

**Critical constraint for PREV-03:** Canvas component JSX must not include `transition`, `duration-*`, `ease-*`, or any Tailwind transition utility on elements that carry background-color or text-color. These would create a visible animation on mode switch, violating the "snaps immediately" requirement.

**Anti-pattern:**
```tsx
// WRONG — will animate on mode switch
<div className="bg-background transition-colors duration-200">
```

**Correct:**
```tsx
// RIGHT — instantaneous
<div className="bg-background">
```

### Pattern 3: Sidebar CSS Variables Already Available

**What:** `globals.css` already declares `--sidebar`, `--sidebar-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border`, `--sidebar-ring`, `--sidebar-primary`, `--sidebar-primary-foreground` at `:root` (both default and `.dark` variants), AND they are exposed to Tailwind via `@theme inline` as `--color-sidebar*`.

**Implication:** The admin sidebar can use `bg-sidebar`, `text-sidebar-foreground`, `bg-sidebar-accent`, `text-sidebar-accent-foreground` as standard Tailwind classes without any additional configuration. These are first-class Tailwind color utilities.

```tsx
// Sidebar active nav item
<li className="bg-sidebar-accent text-sidebar-accent-foreground rounded-md px-3 py-2 flex items-center gap-2">
  <LayoutDashboard size={16} />
  Dashboard
</li>

// Sidebar inactive nav item
<li className="text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-md px-3 py-2 flex items-center gap-2 cursor-default">
  <Palette size={16} />
  Themes
</li>
```

**Note:** The `injector.ts` currently only writes 22 core shadcn variables — it does NOT write sidebar variables. This means the sidebar will use the default sidebar values from globals.css OKLCH declarations at `:root`, not theme-specific values. This is acceptable for Phase 3; the sidebar will still respond visually to the `.dark` class cascade (if ever used), but won't track the preset's accent color. The requirement only specifies that CSS variables are used — it doesn't require sidebar tokens to be preset-specific.

### Pattern 4: ThemeBrowser Integration Surface

**What:** `ThemeBrowser.tsx` is modified to replace `<ThemePreview />` with `<CanvasTabs />`. The existing `<main>` layout changes from `items-center` to accommodate full-width canvas content.

```tsx
// ThemeBrowser.tsx — modified structure
<main className="flex min-h-screen flex-col px-8 pt-16 pb-16">
  {/* existing: heading, subtitle, Light/Dark toggle, swatch strip */}
  ...
  {/* REMOVED: <ThemePreview /> */}
  {/* ADDED: */}
  <CanvasTabs />
</main>
```

The `items-center` on the outer `<main>` should be removed or scoped — CanvasTabs needs to be full-width, but the existing header content above can stay centered via its own `text-center` / `mx-auto` classes.

### Pattern 5: Admin Panel Two-Column Layout

**What:** The admin panel uses a flex row for sidebar + main content. No CSS Grid needed.

```tsx
// AdminPanelCanvas.tsx — outer layout
<div className="flex w-full min-h-[600px]">
  {/* sidebar */}
  <aside className="w-60 flex-shrink-0 bg-sidebar border-r border-border px-4 pt-6">
    ...
  </aside>
  {/* main content */}
  <main className="flex-1 p-8">
    ...
  </main>
</div>
```

The `w-60` Tailwind class maps to `240px` (60 × 4px = 240px), matching the UI-SPEC's "240px fixed" sidebar width.

### Anti-Patterns to Avoid

- **Using `useThemeStore()` inside canvas components:** Canvas components must not subscribe to the store. They theme via CSS cascade only. Subscribing unnecessarily would cause React re-renders on every theme switch, which is the behavior the architecture explicitly avoids.
- **Adding `overflow-hidden` or `overflow-auto` to the canvas wrapper:** The design calls for natural browser scroll. Any scroll container shortens the canvas and creates a scroll-within-scroll UX problem.
- **`max-w-*` on the outer CanvasTabs div:** The canvas must be full-width. Only inner sections define their own `max-w-*` (e.g., the hero's `max-w-3xl mx-auto`).
- **`transition-colors` on any canvas element:** Violates PREV-03's "snaps immediately" requirement.
- **Hardcoding colors:** Any `text-[#3b82f6]`, `bg-[oklch(...)]`, etc. breaks CSS cascade theming. All color must go through semantic Tailwind classes.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Data table styling | Custom `<table>` with inline styles or ad-hoc classes | `shadcn add table` | Pre-composed table components with correct border/padding/hover semantics |
| Tab switching | Custom CSS tabs with complex state | `useState` + conditional render | No animation needed; simple boolean state is the right complexity level |
| Icon library | SVG hand-coded icons | `lucide-react` (already installed) | Already in dependency tree via shadcn; `Zap`, `ShieldCheck`, `Download`, `LayoutDashboard`, `Palette`, `BarChart2`, `Settings`, `Users` are all available |
| CSS variable reading in React | `getComputedStyle(root).getPropertyValue('--primary')` | Tailwind semantic classes | CSS variables are consumed by Tailwind's class system; no JS reading needed |

**Key insight:** This phase is entirely about JSX composition, not infrastructure. Every technical primitive (CSS variables, Tailwind, shadcn components, icons) is already installed and operational.

---

## Common Pitfalls

### Pitfall 1: `items-center` on the `<main>` Element Breaks Full-Width Canvas

**What goes wrong:** The current `ThemeBrowser.tsx` has `items-center` on the `<main>` flex container. Adding `<CanvasTabs />` inside it will center the canvas horizontally and constrain its width to fit-content, producing a narrow centered box instead of full-width layout.

**Why it happens:** `items-center` on a vertical flex container means `align-items: center`, which shrinks flex children to their intrinsic width.

**How to avoid:** Remove `items-center` from the `<main>` className, OR add `w-full` to `CanvasTabs`'s root div, OR use `self-stretch` on the CanvasTabs wrapper. The cleanest fix is removing `items-center` from `<main>` and re-centering only the header content (heading, subtitle, toggle, swatches) with `mx-auto` on their container.

**Warning signs:** Canvas looks narrow and centered instead of spanning the full viewport width.

### Pitfall 2: ThemePreview Deletion Must Not Orphan the Import

**What goes wrong:** `ThemeBrowser.tsx` currently imports `ThemePreview` at the top. If the file is deleted without updating the import, the Next.js build fails with a module-not-found error.

**How to avoid:** In the same task that creates `CanvasTabs.tsx`, update `ThemeBrowser.tsx` to remove the import and `<ThemePreview />` usage, then delete `ThemePreview.tsx`. Do all three as one atomic change.

### Pitfall 3: Tailwind `bg-muted/30` Opacity Syntax Requires OKLCH Variables

**What goes wrong:** The UI-SPEC calls for `bg-muted/30` on the feature highlights section background. Tailwind's opacity modifier syntax (`/30`) works by injecting a CSS `opacity` on the color channel. This requires the underlying CSS variable to be expressed in a color space that Tailwind can manipulate — specifically, Tailwind 4 expects CSS variables to be in a color-function format (e.g., `oklch(...)`) not raw channel values.

**Current state:** `applyTheme` writes `oklch(...)` formatted strings directly to `--muted` via `hexToOklch`. This should work with Tailwind 4's opacity modifier. However, the globals.css fallback declares `--muted` as HSL channel values (e.g., `240 4.8% 95.9%`) which are NOT in a color function and will break opacity modifiers.

**How to avoid:** The canvases will see the OKLCH values injected by `applyTheme` (not the globals.css HSL fallback) as long as the store has initialized. Use `bg-muted/30` as specified — it will work correctly once the app hydrates and `ThemeSync` fires. Avoid any opacity modifiers in the FOUC-critical first paint path.

**Warning signs:** Feature section background appears fully opaque or fully transparent before hydration.

### Pitfall 4: `w-60` vs Hardcoded `width: 240px`

**What goes wrong:** Using inline `style={{ width: '240px' }}` on the sidebar instead of `w-60` breaks Tailwind's purging/scanning and creates inconsistency with the rest of the codebase.

**How to avoid:** Use `w-60` (Tailwind: 15rem = 240px with default 4px base). Also add `flex-shrink-0` to prevent the sidebar from compressing when the main content is wide.

### Pitfall 5: Lucide Icon Size — Use `size` Prop Not `className`

**What goes wrong:** Setting icon size with `className="w-4 h-4"` works, but Lucide's native `size` prop is cleaner and the pattern used in the UI-SPEC.

**How to avoid:** Use `<LayoutDashboard size={16} />` for 16px icons and `<Zap size={20} />` for 20px icons, matching the UI-SPEC's specified sizes.

---

## Code Examples

Verified patterns from existing codebase and shadcn docs:

### Installing the Table Component
```bash
npx shadcn add table
```
Produces `src/components/ui/table.tsx` with these exports:
- `Table`, `TableHeader`, `TableBody`, `TableFooter`
- `TableHead`, `TableRow`, `TableCell`, `TableCaption`

### shadcn Table Usage Pattern
```tsx
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow
} from "@/components/ui/table";

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Ocean Calm</TableCell>
      <TableCell><Badge variant="default">Active</Badge></TableCell>
    </TableRow>
  </TableBody>
</Table>
```

### Feature Card Pattern (landing page)
```tsx
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Zap } from "lucide-react";

<Card>
  <CardHeader className="pb-2">
    <Zap size={20} className="text-primary mb-2" />
    <CardTitle className="text-sm font-semibold">Instant Themes</CardTitle>
  </CardHeader>
  <CardContent>
    <p className="text-sm text-muted-foreground">
      Pick a mood word and generate a complete design token set in under 3 seconds.
    </p>
  </CardContent>
</Card>
```

### Stats Card Pattern (admin panel)
```tsx
<Card>
  <CardHeader className="pb-1">
    <p className="text-sm font-semibold">Themes Generated</p>
  </CardHeader>
  <CardContent>
    <p className="text-[1.75rem] font-semibold leading-[1.1]">1,284</p>
    <p className="text-sm text-muted-foreground mt-1">+12% this week</p>
  </CardContent>
</Card>
```

### Mode-Instant CSS (no transition)
```tsx
// Correct — no transition classes on color-bearing elements
<section className="bg-background px-12 py-16">

// Wrong — will animate on mode switch
<section className="bg-background transition-colors duration-300 px-12 py-16">
```

### ThemeBrowser.tsx Update Pattern
```tsx
// Replace:
import { ThemePreview } from "./ThemePreview";
// ...
<div className="mt-6 w-full flex justify-center">
  <ThemePreview />
</div>

// With:
import { CanvasTabs } from "./CanvasTabs";
// ...
<CanvasTabs />
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `next-themes` package for dark mode | Direct CSS variable injection via `applyTheme` + `setMode` | Phase 2 decision | No `.dark` class needed; injector overwrites `:root` directly |
| Tailwind HSL channel variables | OKLCH `oklch(L C H)` format | Tailwind 4 + shadcn v4 | `bg-muted/30` opacity syntax works; raw channel values (`0 0% 100%`) do NOT work with opacity modifiers in Tailwind 4 |
| `tailwind.config.js` | `@import 'tailwindcss'` in CSS | Tailwind v4 | No JS config file; all Tailwind config is in globals.css via `@theme inline` |

**Deprecated/outdated:**
- `ThemePreview.tsx`: Replaced by the two canvas components in this phase. Must be deleted (not kept as dead code).

---

## Open Questions

1. **Sidebar token injection: will preset colors reach sidebar CSS variables?**
   - What we know: `applyTheme` in `injector.ts` iterates `Object.entries(colorSet)` and writes `--{key}` for each. The `ShadcnColorSet` in `schema.ts` defines which keys are written.
   - What's unclear: Whether `sidebar`, `sidebar-foreground`, etc. are included in `ShadcnColorSet` — if not, sidebar will use the globals.css OKLCH defaults, not preset colors.
   - Recommendation: Read `src/lib/tokens/schema.ts` before implementing AdminPanelCanvas to confirm which variables are in scope. If sidebar tokens are missing from presets, the sidebar will still render with correct light/dark CSS defaults from globals.css — acceptable for Phase 3.

2. **`main` flex layout refactor scope**
   - What we know: `ThemeBrowser.tsx` uses `items-center` which constrains child widths.
   - What's unclear: Whether the swatch strip also needs `items-center` to stay centered, or if it can be centered via `mx-auto` on its own div.
   - Recommendation: Remove `items-center` from `<main>`, wrap the existing header content (h1, p, toggle buttons, swatch strip) in `<div className="flex flex-col items-center w-full">`, and let `<CanvasTabs />` sit as a full-width sibling.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest (already configured) |
| Config file | `vitest.config.ts` at project root |
| Quick run command | `npm test` |
| Full suite command | `npm test` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PREV-01 | Landing page canvas renders without errors | manual-only | N/A — React component render, no DOM in vitest (environment: node) | N/A |
| PREV-02 | Admin panel canvas renders without errors | manual-only | N/A — React component render, no DOM in vitest (environment: node) | N/A |
| PREV-03 | Mode toggle triggers `applyTheme` with correct mode | manual-only | N/A — requires browser DOM observation | N/A |

**Justification for manual-only:** Vitest is configured with `environment: "node"` — there is no JSDOM or browser environment available. React component render tests require DOM. Installing `@testing-library/react` + JSDOM would be a significant configuration change out of scope for this phase. All three PREV requirements are verified through visual browser inspection after implementation.

**Existing tests are unaffected:** The five existing test files (`color.test.ts`, `schema.test.ts`, `wcag.test.ts`, `injector.test.ts`, `presets.test.ts`) test pure utility functions and will continue passing after Phase 3 changes.

### Sampling Rate
- **Per task commit:** `npm test` (verify existing tests still pass — no new test files)
- **Per wave merge:** `npm test`
- **Phase gate:** `npm test` green + visual browser inspection of both canvases under all 6 presets in both light and dark mode

### Wave 0 Gaps
None — no new test infrastructure required. Existing test setup covers Phase 3's scope (no new utility functions being added). Canvas components are verified through `npm run build` (TypeScript type check) and visual browser inspection.

---

## Sources

### Primary (HIGH confidence)
- `src/store/theme-store.ts` — confirmed `setMode` calls `applyTheme` synchronously; no `.dark` class toggling
- `src/lib/injector.ts` — confirmed direct `setProperty` on `document.documentElement`
- `src/app/globals.css` — confirmed sidebar CSS variables declared, OKLCH format, `@theme inline` exposure to Tailwind
- `src/components/theme-browser/ThemeBrowser.tsx` — confirmed integration surface, `items-center` constraint
- `src/components/ui/` — confirmed Button, Card, Badge installed; Table NOT installed
- `vitest.config.ts` — confirmed `environment: "node"`, no DOM

### Secondary (MEDIUM confidence)
- shadcn/ui Table component API — standard shadcn component, API shape derived from existing installed components (button.tsx, card.tsx pattern) and standard shadcn documentation patterns
- Tailwind 4 opacity modifier + OKLCH variable compatibility — inferred from Tailwind 4 CSS variable handling documented in globals.css `@theme inline` pattern already in use

### Tertiary (LOW confidence — none)
None.

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries already installed and operational; only `shadcn add table` is new
- Architecture: HIGH — based on direct code reading of existing components, no speculation
- Pitfalls: HIGH — based on actual code inspection (items-center in ThemeBrowser.tsx, OKLCH vs HSL cascade behavior in globals.css, no DOM in vitest)

**Research date:** 2026-03-17
**Valid until:** 2026-04-17 (stable stack, 30-day validity)

# Phase 3: Preview Canvases - Context

**Gathered:** 2026-03-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Construct two realistic example page layouts — a landing page and an admin panel — that render under the active theme's CSS variables. Users can switch between them via tabs and toggle light/dark mode to judge whether a theme actually works in context. Theme management (saving, history) is Phase 5. LLM generation is Phase 4.

</domain>

<decisions>
## Implementation Decisions

### App shell & layout restructure
- Single-page, stacked layout: swatch strip + light/dark toggle remain at the top (existing ThemeBrowser header), followed by canvas tabs, followed by canvas content
- No new routes — the entire experience stays on `/`
- The current `ThemePreview` component (buttons/badge/card snippet) is **removed entirely** — the new canvases replace it
- Canvas tabs use plain text labels: "Landing Page" and "Admin Panel"

### Canvas presentation
- Full-width, no device frame or chrome — canvas content fills the full app width below the tabs
- Naturally scrollable — canvas sections flow down the page with no height constraints or internal scroll
- No border/shadow box around the canvas — it reads as an actual page section, not a preview widget

### Landing page canvas content
- Real-looking English copy (not lorem ipsum) — product name, tagline, feature names, CTA text
- Sections: top navigation bar, hero (headline + subline + two CTA buttons), feature highlights row (3 cards), and a simple CTA/footer strip
- Image/illustration areas handled as colored placeholder blocks using theme CSS variables (e.g., `bg-muted`, `bg-accent`) — no real images or SVGs
- Uses shadcn/ui components where they fit naturally (Button, Card, Badge)

### Admin panel canvas content
- Sections: sidebar navigation (left), main content area with stats cards row + data table
- Data table: ~5 rows, 4-5 columns, static hardcoded data — enough to show table colors, borders, and row contrast under the active theme
- No interactive sorting, filtering, or pagination — purely static display
- Stats cards: 3-4 cards with a metric, label, and subtle trend indicator (just text)
- Uses shadcn/ui Card, Badge; HTML table or shadcn Table component for the data table

### Light/dark toggle
- Toggle stays where it is — in the ThemeBrowser section with the swatch strip, not moved to the canvas area
- Mode switching is instant via CSS cascade (CSS variable injection only, no React re-render of canvas content)
- No CSS transition on mode switch — snaps immediately per PREV-03 requirement

### Claude's Discretion
- Exact copy text and product name for the landing page canvas
- Exact column names and data for the admin table
- Sidebar navigation items for the admin panel
- Responsive behavior at narrow viewports (mobile is out of scope; just don't break at reasonable desktop widths)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` — PREV-01 (landing page canvas), PREV-02 (admin panel canvas), PREV-03 (light/dark toggle, instant CSS cascade)

### Prior phase outputs (integration points)
- `.planning/phases/02-theming-engine/02-CONTEXT.md` — CSS injection approach, Zustand store shape (`activePreset`, `activeMode`, `setMode`)
- `src/store/theme-store.ts` — `useThemeStore` hook: `activeMode`, `setMode` — canvas needs only `activeMode` to know which color set is active; CSS cascade handles the rest
- `src/lib/injector.ts` — `applyTheme` writes CSS variables to `:root`; canvas components just use Tailwind/shadcn classes and they inherit automatically

### Token schema
- `src/lib/tokens/schema.ts` — shadcn CSS variable names (22 per mode) — canvas should use these variable names via Tailwind classes (bg-background, text-foreground, etc.)

No external ADRs or design docs — requirements are fully captured in decisions above and REQUIREMENTS.md.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/components/theme-browser/ThemeBrowser.tsx` — The page root component; canvas tabs + canvas area will be added below the existing swatch strip section here (or extracted into a sibling component)
- `src/store/theme-store.ts` — `useThemeStore()` provides `activeMode` — canvas tab bar needs this to know current mode; canvases themselves don't need to read the store (CSS cascade handles theming)
- `src/components/ui/button.tsx`, `card.tsx`, `badge.tsx` — Shadcn components already installed; usable directly in canvas content
- `src/lib/injector.ts` — No changes needed; canvases consume CSS variables passively

### Established Patterns
- CSS variable injection to `:root` is the theming mechanism — canvas components just use standard Tailwind semantic classes (`bg-background`, `text-foreground`, `text-muted-foreground`, `bg-primary`, etc.) and they theme automatically
- Client components use `"use client"` directive; canvas components that read from Zustand store need this; static canvas content sections can be plain React (no client directive needed)
- shadcn/ui component imports from `@/components/ui/` — consistent with existing patterns

### Integration Points
- `ThemeBrowser.tsx` is the integration surface — canvas tabs and canvas content replace the current `<ThemePreview />` section
- Phase 4 (LLM Generation) will add a prompt input above or alongside the swatch strip in the same ThemeBrowser page; canvas sections remain unchanged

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

*Phase: 03-preview-canvases*
*Context gathered: 2026-03-17*

# Feature Landscape

**Domain:** UI Moodboard / Theme Generator Web App
**Researched:** 2026-03-17
**Confidence note:** Based on training knowledge of tools named in research prompt (Coolors, Realtime Colors, UI Colors, Doppler, Radix Themes, shadcn/ui themes, Storybook themes, Supernova, Specify, Style Dictionary) — all observed prior to August 2025 knowledge cutoff. No live web verification was possible (external tools blocked). Confidence: MEDIUM overall.

---

## Table Stakes

Features users expect. Missing = product feels incomplete or unusable.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Text prompt input for theme generation | Core value proposition; all modern AI-first tools offer it | Low | Simple textarea with submit — complexity is in the LLM call, not the UI |
| Live preview that updates instantly | Coolors, Realtime Colors, Radix Themes configurator all do this; users now expect zero-lag feedback | Medium | Requires CSS variable injection at runtime; debounce LLM calls |
| Color palette display (primary, secondary, accent, neutral, surface, destructive) | Every theme tool shows colors as swatches with hex values | Low | 6–8 semantic roles minimum; Radix/shadcn model is the reference |
| Apply theme to at least one real component layout | Realtime Colors shows typography+buttons+cards; shadcn themes page shows a full component gallery | Medium | Even a single realistic page beats an abstract swatch grid |
| Copy/export CSS variables | shadcn themes page has direct "Copy code" for :root CSS variables; Coolors has hex export; users expect to take output somewhere | Low | One-click copy of a CSS :root block; no file download required at minimum |
| Preset themes as starting points / fallback | Every tool has baked-in examples (Coolors palettes, shadcn built-in themes, Radix accent colors). Users arriving cold need something to explore | Low | 6–12 curated presets; also satisfies offline fallback requirement |
| Keyboard shortcut for regenerate | Coolors made spacebar-to-generate iconic; it's now a genre convention | Low | Single keybind (Space or Enter); extremely low effort, high perceived polish |
| Undo/redo or "previous result" navigation | Users generating repeatedly want to go back to something they liked | Low | Keep a short history (last 10 generations) in memory/localStorage |
| Save named themes to local storage | Users want to keep results without signing up; shadcn lets you copy code, Coolors has URL-based palettes | Low | localStorage is sufficient for a personal tool; no backend required |
| Dark / light mode for the preview canvas | Every design tool previews both; a theme that only looks good in one mode is incomplete | Medium | Toggle between dark/light preview context; token set must cover both |

---

## Differentiators

Features that set this product apart. Not universally expected, but meaningfully valued.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Image upload as theme seed | Coolors has image palette extraction; GPT-4o/Claude vision can extract mood + palette + typography feel from a reference image — richer than color-only extraction | High | Requires multimodal LLM call; image preprocessing (resize before sending); shows strong "moodboard" identity |
| Multiple example page layouts as preview canvases | Most tools show component galleries; showing a full landing page, an admin panel, a data-heavy table page, and a card grid gives users a realistic feel per page type | High | This is the core differentiator per PROJECT.md; landing + admin + tables + cards = 4 canvases |
| Typography token generation (font pairing, size scale, weight) | Coolors is color-only; Realtime Colors adds fonts; having LLM suggest a full typographic system alongside colors is rare | Medium | Requires font loading (Google Fonts API) + LLM-chosen pairings |
| Motion/feel tokens (easing curves, transition duration, animation personality) | Virtually no consumer theme tool generates motion tokens; Supernova/Specify handle it for enterprise but not in a generative UX | High | Low-risk to scope minimally: just easing + duration; can be applied to micro-interactions on preview components |
| Shape + spacing tokens (border-radius scale, component density) | Radix Themes configurator has a radius slider; shadcn has "Default/New York" style variants; LLM-driven radius + density is rare | Medium | Map to 3–4 density presets (compact/default/relaxed) + radius scale (none/sm/md/lg/full) |
| Prompt history as browsable timeline | Users treat AI generation as exploration; seeing past prompts + their visual result as a timeline feels like a sketchbook | Medium | localStorage-persisted list; thumbnail or color swatch per entry; click to restore |
| One-click Tailwind config export | shadcn themes output CSS variables; Tailwind users want `extend.colors` + font config in tailwind.config.js format; uncommon in free tools | Medium | JSON → Tailwind config template; purely client-side transform |
| Style Dictionary JSON export | Enterprise/workflow users want tokens in platform-neutral format; Style Dictionary is the open standard | Medium | Well-defined schema; client-side only; enables downstream Figma tokens import |
| "Explain this theme" narrative | LLM generates a short paragraph describing the mood and intent of the generated theme — helps users articulate why they liked it | Low | Single additional LLM call or include in the same generation response |
| Shareable URL encoding theme | Coolors uses URL hash encoding for palettes; encoding a full design token set in a URL query param lets users share without a backend | Medium | Token set → base64/compressed JSON in URL; must stay under ~2KB limit or use a shortener |

---

## Anti-Features

Features to explicitly NOT build for this project.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| User authentication / accounts | Solo personal tool; adds backend complexity, auth flows, session management for no benefit | localStorage for all persistence |
| Real-time multiplayer / collaboration | Not in scope; adds WebSockets, conflict resolution, user identity for a solo tool | Ignore entirely |
| Custom component upload | Requires a sandboxed component renderer (iframe + dynamic import), security review, massive scope creep | Use a fixed public design system (shadcn/ui) as the preview surface |
| A/B comparison of two themes side-by-side | Adds layout complexity; history navigation achieves 80% of the value more simply | History timeline with click-to-restore is sufficient |
| Figma plugin integration | Separate distribution surface (Figma plugin API), different deploy model, out of scope | Export JSON that users can manually import via Figma Tokens plugin |
| Monetization tier / paywall | Personal tool; adds payment flow complexity | Build as completely free personal tool |
| Component-level token overrides | Granular per-component theming (e.g., card border-radius independent of global radius) goes deep into design token architecture | Global token scales only; per-component overrides deferred indefinitely |
| WCAG contrast checker / accessibility auditing | Valuable but a separate tool category; adds significant domain complexity | Ensure generated palettes use readable contrast by default via LLM prompt instruction |
| Native mobile app (iOS/Android) | Web-only per constraints; unnecessary duplication | PWA-level offline support via service worker if desired |
| Version history with diffs | Full token diff visualization across saves is complex; a sketchbook-style prompt history serves the need | Ordered history list with restore is sufficient |

---

## Feature Dependencies

```
Image upload → Multimodal LLM call (image upload requires vision-capable model)
Typography generation → Font loading (Google Fonts API or local font files)
Motion tokens → Component animations (preview components must animate to show motion tokens)
Multiple example page layouts → Component library integration (shadcn/ui components must be wired up)
Dark/light preview toggle → Dual token set generation (LLM must output both light + dark token values)
Save themes → Export CSS variables (save is prerequisite; export reads saved data)
Save themes → Prompt history timeline (history requires persistence layer)
Tailwind config export → Save themes (export reads saved token data)
Style Dictionary export → Save themes (same dependency)
Shareable URL → Token serialization (theme must be representable as URL-safe string)
```

---

## MVP Recommendation

Prioritize (table stakes + highest-value differentiators):

1. Text prompt input → LLM theme generation (core loop)
2. Image upload as additional seed (core differentiator, defined in PROJECT.md)
3. Live preview on 4 example page canvases (landing, admin, tables, cards) — the primary differentiator
4. Dark/light preview toggle
5. Preset themes as fallback (offline + cold-start UX)
6. Save themes to localStorage
7. Export CSS variables (one-click copy)
8. Keyboard shortcut for regenerate (spacebar)
9. Undo/previous result navigation

Defer to later phases:
- **Tailwind config export**: Useful but secondary to CSS variables; add after core loop is solid
- **Style Dictionary JSON export**: Enterprise pattern; low personal utility at first
- **Shareable URL**: Nice-to-have; no backend needed but requires serialization work
- **"Explain this theme" narrative**: Delightful but not core; add after preview canvases are done
- **Motion tokens**: Highest complexity; defer until typography + color + shape are stable

---

## Competitive Reference Notes

These observations are from training knowledge (MEDIUM confidence — tools were live as of mid-2025):

**Coolors** — Gold standard for palette generation UX. Spacebar-to-generate is iconic. URL encoding for share. Export to multiple formats (CSS, SCSS, JSON, Adobe, Figma). No live component preview — color swatches only.

**Realtime Colors** — Shows typography + color applied to a mock landing page layout. Live preview as you adjust. Closest analog to this project's canvas concept. No LLM generation — manual sliders only.

**Radix Themes configurator** — Per-component panel on left, live Radix UI component grid on right. Accent color picker, gray scale picker, radius slider, scaling slider. Export as CSS variable snippet. No image input, no LLM, no typography pairing.

**shadcn/ui themes page** — Preset theme tiles (Default, Rose, Blue, etc.) applied to a component gallery including cards, calendar, data table, stats panels. One-click CSS variable copy. No generation — selection only. The most realistic component preview of any free tool.

**Supernova / Specify / Style Dictionary** — Enterprise-grade design token pipeline tools. Style Dictionary is the open-source standard for token transformation to any output format (CSS, SCSS, iOS, Android, Tailwind). Supernova/Specify add Figma sync, team collaboration, versioning. Far heavier than needed for a personal moodboard tool but their export format taxonomy is the reference.

**Doppler** — Color palette tool with live web preview in an iframe of user's own site. Interesting "your real site as canvas" pattern, but requires URL input + script injection. Too complex for this project's scope.

---

## Sources

- PROJECT.md context (direct read)
- Training knowledge of listed tools: Coolors, Realtime Colors, Radix Themes configurator, shadcn/ui themes page, Supernova, Specify, Style Dictionary, Doppler — all observed prior to August 2025 knowledge cutoff
- CONFIDENCE: MEDIUM (no live web verification possible in this session; findings reflect tools as observed, though UI details may have changed post-cutoff)
- Validation recommended: Verify current shadcn/ui themes export format, current Radix Themes configurator token output, Style Dictionary v4 schema (released ~2024)

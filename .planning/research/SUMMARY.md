# Project Research Summary

**Project:** Moodboard Studio
**Domain:** AI-powered UI theme generator / moodboard web app
**Researched:** 2026-03-17
**Confidence:** MEDIUM (all research from training data, August 2025 cutoff — no live web verification available)

## Executive Summary

Moodboard Studio is an AI-driven design token generator that takes text prompts and reference images as input and produces live, applied UI themes across realistic preview canvases. The product class is well-understood: Coolors, Realtime Colors, and the shadcn/ui themes page define the genre conventions, and this project extends that genre by combining LLM-based structured generation with a multi-canvas component preview surface. The recommended approach is a tight stack — Next.js 15 + shadcn/ui + CSS custom properties + Vercel AI SDK — where the entire theming mechanism runs through native CSS variable injection on `:root`. This is the exact pattern shadcn/ui is built for, meaning every component in the preview canvases re-themes via CSS cascade with zero React re-renders.

The build order is well-defined by architectural dependencies. The token schema must be defined first because every other layer depends on it: the Zod validator, the LLM prompt, the CSS injector, and the export service all derive from the same shape. The recommended sequence is schema and injection core, then static preset themes and example page canvases, then LLM integration, then persistence and export. This order means the visual output is testable before the LLM is wired up, which de-risks the most complex integration step.

The three highest risks are: (1) the shadcn/ui HSL channel-only color format (`222.2 47.4% 11.2%`) conflicting with LLM outputs that default to hex — requiring programmatic conversion rather than LLM prompt compliance; (2) Vercel serverless timeouts under Hobby plan cutting off non-streaming LLM calls; and (3) FOUC on page reload when the saved theme is applied after hydration rather than before first paint. All three have well-understood mitigations: hex-to-HSL conversion at injection time, streaming responses via Edge Runtime, and a blocking `<head>` script reading localStorage before paint.

## Key Findings

### Recommended Stack

The stack is centered on Next.js 15 with App Router deployed on Vercel, using shadcn/ui as the component and theming surface. shadcn/ui's copy-in model means its CSS variable layer (`--background`, `--primary`, `--radius`, etc.) is directly writable at runtime — theme changes are applied by calling `document.documentElement.style.setProperty` and the entire component library re-themes instantly via CSS cascade. The Vercel AI SDK (`ai` package, v4.x) handles all LLM orchestration with a provider-agnostic interface supporting Claude and GPT-4o interchangeably. Zustand with persist middleware handles app state and localStorage serialization in a single store. No database, no auth, no backend persistence — this is an offline-capable personal tool.

Two stack choices need verification before project start: Tailwind CSS 4 + shadcn/ui compatibility (both were relatively new at knowledge cutoff, mid-2025) and Style Dictionary v4 stable release status. Both are MEDIUM confidence. The core stack — Next.js 15, React 19, shadcn/ui CSS variable architecture, Vercel AI SDK, Zustand — is HIGH confidence.

**Core technologies:**
- **Next.js 15 (App Router):** App shell + API routes — serverless API route protects LLM API keys from the browser
- **shadcn/ui (latest):** Component library + theming surface — CSS variable architecture is the runtime theming mechanism
- **Tailwind CSS 4:** Utility styling (MEDIUM confidence — verify shadcn/ui Tailwind 4 stability before committing)
- **Vercel AI SDK 4.x:** LLM orchestration — `generateObject` with Zod schema enforces structured JSON output natively
- **Anthropic Claude 3.5/3.7 Sonnet:** Primary LLM — best multimodal instruction-following for structured JSON + vision
- **Zod 3.x:** Token schema validation — validates LLM output before any CSS injection occurs
- **Zustand 5.x + persist middleware:** App state + localStorage serialization in one store
- **react-dropzone 14.x:** Drag-and-drop image input
- **Style Dictionary 4.x:** Multi-format token export (CSS vars, JSON, DTCG format) — install only if multi-format export is needed
- **Vitest 2.x:** Unit tests for Zod schemas and token transformation logic

### Expected Features

The genre establishes clear table stakes that users arrive expecting. The differentiating features are the multi-canvas component preview (the primary differentiator per project scope) and the image-as-theme-seed capability. Both require the LLM integration to be fully functional before they can be built.

**Must have (table stakes):**
- Text prompt input for theme generation — the core loop
- Live preview that updates instantly — CSS variable injection handles this with zero lag
- Color palette display (6-8 semantic roles: primary, secondary, accent, muted, surface, destructive)
- Apply theme to at least one real component layout — even one canvas beats an abstract swatch grid
- Copy/export CSS variables — one-click `:root` CSS block is the minimum acceptable export
- Preset themes as starting points — satisfies offline fallback and cold-start UX simultaneously
- Keyboard shortcut for regenerate (spacebar) — a genre convention since Coolors
- Undo/previous result navigation (last 10 generations in memory/localStorage)
- Save named themes to localStorage
- Dark/light mode toggle for the preview canvas

**Should have (competitive differentiators):**
- Image upload as theme seed — multimodal LLM + react-dropzone; requires client-side resize before base64 encoding
- Multiple example page canvases (landing, admin, tables, cards) — the primary differentiator over existing tools
- Typography token generation (font pairing + size scale) — uncommon in free tools; requires Google Fonts loading
- Shape + spacing tokens (border-radius scale, density presets) — Radix Themes configurator has radius slider; LLM-driven is rarer
- Motion/feel tokens (easing curves, transition duration) — virtually no consumer tool generates these
- Prompt history as browsable timeline — localStorage-persisted list with swatch per entry; sketchbook UX
- "Explain this theme" narrative — LLM generates mood/intent paragraph; single extra response field or separate call

**Defer (v2+):**
- Tailwind config export (`extend.colors` format) — useful but secondary to CSS variables
- Style Dictionary JSON export — enterprise pattern; low personal utility at first
- Shareable URL encoding — requires serialization work, no backend needed, but not core
- Motion token generation — highest complexity; defer until color + typography + shape are stable

### Architecture Approach

The app is a single-page Next.js application with all persistence in localStorage and all LLM calls proxied through a single Vercel Node.js API route. The theming layer is purely client-side: CSS custom properties are injected on `document.documentElement` when the active theme changes in the Zustand store. The architecture has no database, no auth, no external services beyond the LLM vendor API. The component build order follows strict layering: token schema first, CSS injector second, preset data third, example pages fourth, LLM integration fifth, then persistence and export. This order allows visual testing with static presets before the LLM is integrated.

**Major components:**
1. **ThemeTokens schema + Zod validator** — the single source of truth; every other component depends on this shape
2. **CSS Injector** — reads `activeTheme` from the store, writes CSS custom properties to `:root`; pure function, no React
3. **ThemeStore (Zustand)** — holds `activeTheme`, `savedThemes[]`, `presets[]`, `status`; persist middleware handles localStorage
4. **Example Pages (4x)** — static shadcn/ui component showcases (landing, admin, tables, cards); pure CSS variable consumers
5. **ThemeInputPanel + LLMClient** — text/image input UI + browser fetch wrapper to the API route
6. **Vercel API Route `/api/generate-theme`** — Node.js runtime, proxies to LLM vendor, validates output with Zod
7. **ExportService** — serializes active theme to CSS variable block or JSON; reads store, triggers blob download
8. **OfflineDetector** — monitors `navigator.onLine` + API errors; sets `isOffline` flag in store

### Critical Pitfalls

1. **shadcn/ui HSL channel format conflict** — shadcn uses `222.2 47.4% 11.2%` (channels only, not full `hsl()` values) because components wrap them in `hsl(var(--primary))`. LLMs default to hex or full `hsl()`. Solution: accept hex from LLM, convert programmatically to HSL channels before injection. Do not rely on LLM prompt format compliance alone. Validate format with regex post-parse.

2. **Vercel serverless timeout on LLM calls** — Hobby plan has a 10-second hard timeout; LLM generation with image inputs can take 15-45 seconds. Solution: use streaming responses from the start (Server-Sent Events or streaming API route). Note: ARCHITECTURE.md recommends Node.js runtime (not Edge) for image payload reasons, while PITFALLS.md suggests Edge for streaming. Resolve at build time by testing both — Node.js runtime with `maxDuration: 60` on Pro is the safer default.

3. **FOUC on page load** — saved theme is applied after hydration, causing a visible flash of the default theme. Solution: inject a blocking synchronous `<script>` in `<head>` via `dangerouslySetInnerHTML` in `app/layout.tsx` that reads localStorage and applies CSS variables before first paint. Apply both theme tokens and dark/light class atomically in a single script to avoid the dark mode race condition (Pitfall 9).

4. **LLM outputs semantically invalid color values** — strings pass JSON/Zod validation but fail CSS (e.g., `#GGH123`, `oklch(1.2 0.5 400)`, descriptive names). Solution: add a post-parse color validation step (regex for hex, then convert to HSL channels) and a fallback to the nearest preset on validation failure. One retry before fallback.

5. **Zod schema / LLM prompt drift** — the prompt's token list and the Zod schema are maintained separately and diverge. Solution: define the canonical token list as a single TypeScript const and generate both the Zod schema and the prompt token list from that source. Colocate prompt template with schema code, not in a separate markdown file.

## Implications for Roadmap

Based on the architectural build order and feature dependencies, the recommended phase structure is:

### Phase 1: Token Schema Foundation
**Rationale:** The ThemeTokens interface and its Zod validator are the single dependency for all other layers. Nothing else can be built until the schema contract is locked. This phase has no external dependencies and is entirely within TypeScript.
**Delivers:** `ThemeTokens` TypeScript interface, Zod validation schema, color validation utilities (hex regex + HSL channel conversion), contrast ratio checker, canonical token list const that generates both schema and prompt token list.
**Addresses:** Table-stakes prerequisite (all features depend on this)
**Avoids:** Pitfall 3 (HSL channel format), Pitfall 8 (naming inconsistency), Pitfall 12 (schema/prompt drift)

### Phase 2: Core Theming Engine (no LLM)
**Rationale:** The CSS injector, preset themes, and Zustand store can be built and fully tested without any LLM integration. Completing this phase means the theming mechanism is verified before the complex LLM wiring begins.
**Delivers:** CSS injector (`injectTheme` function), 6-10 static preset themes, ThemeStore (Zustand with persist), blocking `<head>` script for FOUC prevention, dark/light toggle.
**Uses:** CSS custom properties, Zustand + persist middleware, TypeScript
**Implements:** CSS Injector, ThemeStore, OfflineDetector (preset-based fallback)
**Avoids:** Pitfall 4 (FOUC), Pitfall 9 (dark mode race condition)

### Phase 3: Example Page Canvases
**Rationale:** Example pages are pure CSS variable consumers — they require only the CSS injector (Phase 2) to be functional, not the LLM. Building them early enables visual testing of any theme (preset or LLM-generated) and de-risks the core differentiator before LLM complexity is added. Build in complexity order: landing → cards → admin → tables.
**Delivers:** 4 shadcn/ui component showcase pages (landing, admin, tables, cards), page navigation/routing, canvas switcher UI.
**Addresses:** "Multiple example page canvases" (primary differentiator), "apply theme to real component layout" (table stakes)
**Avoids:** Pitfall 10 (over-engineered pages — build as component showcases, not working apps), Pitfall 13 (Tailwind purge of dynamic class strings)

### Phase 4: LLM Theme Generation
**Rationale:** With the schema, theming engine, and preview canvases all in place, the LLM integration can be built and immediately visualized in context. This is the highest-complexity phase and benefits from everything else being stable first.
**Delivers:** `/api/generate-theme` Vercel API route (Node.js, streaming), LLMClient browser wrapper, ThemeInputPanel (text + image input), streaming progress UI, validation + retry logic, offline fallback to presets on API error.
**Uses:** Vercel AI SDK `generateObject`, Anthropic Claude, react-dropzone, FileReader base64 encoding, Zod
**Implements:** LLMClient, Vercel API Route, ThemeInputPanel
**Avoids:** Pitfall 1 (invalid color values), Pitfall 2 (contrast ratio violations), Pitfall 5 (Vercel timeout — use streaming), Pitfall 6 (image upload size — client-side resize + 2MB cap), Pitfall 7 (navigator.onLine unreliability — degrade on API error)

### Phase 5: Persistence, History, and Export
**Rationale:** Save and export features are purely additive — they read from the established ThemeStore and write to localStorage or trigger downloads. No other component needs to change. This phase also delivers the prompt history timeline (differentiator).
**Delivers:** Save/delete named themes, prompt history timeline with swatch per entry, export CSS variables (one-click copy), keyboard shortcut (spacebar to regenerate), undo/previous result navigation.
**Uses:** Zustand persist, Blob download API, localStorage
**Implements:** ExportService, history UI, ThemeSidebar
**Avoids:** Pitfall 11 (localStorage quota — no base64 images in storage, soft cap at 30 themes with warning), Pitfall 14 (duplicate themes on retry — manual save only, never auto-save on generation)

### Phase 6: Extended Tokens and Export Formats
**Rationale:** Typography, motion, and shape tokens extend the core schema. They are deferred here because the MVP already delivers significant value without them, and they each carry implementation complexity (Google Fonts loading, component animation, spacing system). Export format extensions (Tailwind config, Style Dictionary JSON) are added here as well.
**Delivers:** Typography token generation (font pairing + size scale + Google Fonts), shape/density tokens (border-radius scale, spacing presets), motion tokens (easing + duration), Tailwind config export, Style Dictionary JSON export, "explain this theme" narrative field.
**Addresses:** All deferred differentiators from FEATURES.md
**Avoids:** Attempting motion tokens before color + typography are stable (noted in FEATURES.md)

### Phase Ordering Rationale

- Schema before everything else: Pitfall 12 (schema/prompt drift) and Pitfall 8 (naming inconsistency) both trace to the schema being defined informally. Locking it in Phase 1 eliminates this class of bug.
- Canvases before LLM: The example pages are the primary differentiator. Building them against static presets means the core visual promise is deliverable and testable before the LLM is integrated. It also prevents the LLM complexity from destabilizing canvas work.
- Streaming from the start in Phase 4: Adding streaming to a non-streaming LLM integration is a refactor, not an addition. Starting with streaming avoids Pitfall 5 (Vercel timeout) and produces better UX immediately.
- Persistence after generation: Pitfall 14 (duplicate themes on retry) is avoided by keeping save as an explicit user action. Auto-save on generation is explicitly flagged as a pitfall.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 4 (LLM Integration):** Verify current Vercel Hobby vs Pro timeout limits and streaming behavior with Node.js runtime. Verify current Anthropic/OpenAI base64 image size limits and streaming format. Verify current Claude model tier name (`claude-3-5-sonnet` vs `claude-3-7-sonnet` or later).
- **Phase 6 (Extended Tokens):** Google Fonts API behavior in Next.js 15 App Router (font optimization API vs direct CSS import). Style Dictionary v4 stable release status and DTCG format support.

Phases with standard patterns (skip research-phase):
- **Phase 1 (Token Schema):** Pure TypeScript/Zod — well-documented, stable, no external dependencies.
- **Phase 2 (Theming Engine):** CSS custom properties + Zustand persist — both are highly stable, extensively documented patterns.
- **Phase 3 (Example Pages):** shadcn/ui component composition — well-documented, stable, community examples abundant.
- **Phase 5 (Persistence/Export):** localStorage + Blob download — native browser APIs, no framework dependencies.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | MEDIUM-HIGH | Core stack (Next.js, React, shadcn/ui, Zustand, Vercel AI SDK) is HIGH. Tailwind 4 + shadcn/ui compatibility and Style Dictionary v4 stability are MEDIUM — verify before locking. |
| Features | MEDIUM | Based on training knowledge of competitive tools (Coolors, Realtime Colors, Radix Themes, shadcn/ui themes page) as observed pre-August 2025. UI details may have evolved. |
| Architecture | HIGH | CSS custom property injection, Vercel serverless patterns, and shadcn/ui variable conventions are stable, well-specified patterns with high confidence. |
| Pitfalls | MEDIUM-HIGH | Browser-level pitfalls (localStorage, navigator.onLine, CSS cascade) are HIGH confidence. Vercel-specific limits (body size, timeout values) and LLM API behavior are MEDIUM — verify against current docs. |

**Overall confidence:** MEDIUM — the core technical approach is solid; the uncertainty lives in specific version compatibility and vendor-specific limits that should be spot-checked before Phase 4.

### Gaps to Address

- **Tailwind 4 + shadcn/ui compatibility:** Run `npm info shadcn version` and check ui.shadcn.com/docs/changelog before `create-next-app`. If Tailwind 4 support is unstable, pin to shadcn's Tailwind 3 branch.
- **Vercel timeout and body size limits:** Verify current limits at vercel.com/docs before designing the streaming strategy. The distinction between Edge and Node.js runtime for streaming behavior should be tested early in Phase 4.
- **Claude model name:** Verify current Sonnet tier model ID at docs.anthropic.com before writing the API route. Model names change frequently and the wrong name produces an immediate API error.
- **shadcn/ui HSL channel convention in Tailwind 4:** PITFALLS.md notes this convention may change with Tailwind 4. Verify the exact CSS variable format in use at the project start date.
- **Style Dictionary v4 stable vs RC:** Run `npm info style-dictionary version` before Phase 6. If still RC, evaluate hand-rolling the JSON export instead.

## Sources

### Primary (HIGH confidence)
- shadcn/ui theming documentation — CSS variable convention and `--background`, `--primary` naming scheme: https://ui.shadcn.com/docs/theming
- Next.js 15 App Router documentation: https://nextjs.org/docs
- Vercel AI SDK `generateObject` reference: https://sdk.vercel.ai/docs/reference/ai-sdk-core/generate-object
- Zustand persist middleware: https://docs.pmnd.rs/zustand/integrations/persisting-store-data
- WCAG contrast ratio specification (4.5:1 normal text, 3:1 large text) — stable W3C standard
- CSS custom property specification and inheritance behavior — stable W3C standard
- localStorage 5MB browser quota, `QuotaExceededError` behavior — stable browser behavior
- `navigator.onLine` reliability limitations — well-documented browser behavior

### Secondary (MEDIUM confidence)
- Tailwind CSS 4 + shadcn/ui compatibility: https://ui.shadcn.com/docs/tailwind-v4 — released mid-2025, verify stability
- Style Dictionary v4 + W3C DTCG format support: https://styledictionary.style/ — verify stable vs RC
- Vercel serverless limits (4.5MB body, 10s Hobby, 60s Pro timeout): https://vercel.com/docs — verify current values
- Anthropic / OpenAI base64 image encoding and streaming behavior — training data, verify against current API docs
- Claude model tier naming: https://docs.anthropic.com/en/docs/about-claude/models — model names change; verify before implementation
- Competitive tool feature observations (Coolors, Realtime Colors, Radix Themes, shadcn themes page) — training data as of mid-2025

### Tertiary (LOW confidence)
- Specific pixel/KB thresholds for client-side image resizing before LLM upload — inferred from API limits, test empirically
- Google Fonts API behavior in Next.js 15 App Router font optimization — verify in Phase 6 planning

---
*Research completed: 2026-03-17*
*Ready for roadmap: yes*

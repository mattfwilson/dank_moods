# Project Research Summary

**Project:** Moodboard Studio — v1.1 Typography Intelligence
**Domain:** LLM-driven font selection + Google Fonts dynamic loading in an existing Next.js 15 / shadcn/ui app
**Researched:** 2026-03-27
**Confidence:** HIGH

## Executive Summary

Moodboard Studio v1.1 adds typography intelligence to an already-working theme generator: the LLM will now select real Google Fonts families (not generic stacks) based on aesthetic reasoning, and those fonts will load and render dynamically at runtime. The baseline stack — Next.js 15, shadcn/ui New York, Tailwind 4, Zustand, culori, claude-sonnet-4-6, Zod — is validated and in production. No new npm packages are required. The infrastructure for dynamic font injection already exists in `src/lib/injector.ts`; the work is additive: extend the token schema with semantic font fields, update the LLM system prompt with a curated font taxonomy, and wire new CSS variables for serif and display roles.

The recommended approach is a strict build order driven by TypeScript dependency propagation: schema extension first, presets second, injector third, then system prompt and CSS/layout changes in parallel. All changes land in 6 existing files — no new files are needed. The single most important prompt decision is providing the LLM with a curated allowlist of ~30-40 real Google Fonts names rather than open-ended selection; research confirms LLMs reliably hallucinate commercial font names that do not exist on Google Fonts when unconstrained.

The primary risks are schema migration (new fields must use `.default()` to avoid breaking persisted themes in localStorage), font hallucination (mitigated by the allowlist in the system prompt, hardened by runtime validation), and FOUF on theme switch (acceptable UX tradeoff for a personal tool, addressable with `display=block` or a loading state). GDPR exposure from runtime Google Fonts requests is a known limitation acceptable for a personal tool but must be revisited before any public deployment.

## Key Findings

### Recommended Stack

The v1.1 stack is the existing production stack plus prompt engineering. `next/font` is categorically ruled out for LLM-selected fonts because it requires font family names to be string literals at build time — this is a hard framework constraint, not configurable. The correct approach (`<link>` injection via Google Fonts CSS2 API) is already implemented in `injector.ts` and is the established community pattern confirmed in Vercel's own Next.js discussions.

**Core technologies (unchanged, confirmed fit):**
- Dynamic `<link>` injection — runtime Google Fonts loading — the only viable approach for LLM-chosen fonts; already implemented in `src/lib/injector.ts`
- Google Fonts CSS2 API (`/css2` endpoint) — `wght@` weight syntax, `display=swap`, combined family requests — all verified in official docs
- Zod schema with `.default()` — backward-compatible schema extension — prevents localStorage breakage when new fields are added
- CSS variable cascade on `body` (inline style) — overrides `next/font` class variables without specificity conflicts — pattern already working for `--font-sans`

No new packages required. The only additions are font family data (a curated allowlist) in the system prompt, and optionally a build-time static copy of the Google Fonts catalog for runtime validation.

### Expected Features

The v1.1 feature set is tightly scoped and well-defined. Research confirms the table stakes match the milestone goal, and differentiators are low-complexity, high-value additions.

**Must have (table stakes — required to call v1.1 complete):**
- Schema extended with `fontFamilySerif`, `fontFamilyDisplay`, `fontWeightBody`, `fontWeightHeading` — prerequisite for all downstream work
- LLM system prompt updated with curated allowlist (~30-40 fonts) and 18-category aesthetic taxonomy table — prevents hallucination, enables reliable selection
- Google Fonts CSS API v2 dynamic loading in injector — makes font names actually render
- CSS variables `--font-serif` and `--font-display` injected at runtime — applies fonts to preview canvases
- Body font weight minimum 300 enforced in Zod schema — accessibility guardrail
- Preset themes updated with real Google Fonts names — removes typographic monotony across all 6 presets (currently all share Inter)

**Should have (differentiators, low cost):**
- Italic heading style field (`headingFontStyle: z.enum(["normal", "italic"])`) — strong editorial/fashion differentiator; only 4 fonts support expressive italics (Playfair Display, Cormorant Garamond, Lora, Fraunces)
- Chain-of-thought reasoning step before structured output — improves font pair quality with minimal prompt change
- Runtime allowlist validation with graceful aesthetic-appropriate fallback — prevents silent degradation to browser default

**Defer (v2+):**
- User-editable font override picker (font picker UI)
- Typeface preview thumbnails in theme browser
- Font pairing comparison view (original vs LLM-chosen side by side)
- Self-hosted fonts via `next/font` pre-loading full allowlist (GDPR mitigation if app goes public)

### Architecture Approach

All v1.1 changes are additive edits to 6 existing files. The architecture follows a layered pattern already in place: the Zod schema is the source of truth, the LLM outputs structured tokens conforming to it, `applyTheme()` in `injector.ts` translates tokens to DOM side-effects (CSS variables + `<link>` tags), and Tailwind's `@theme inline` bridge makes those variables available as utility classes to shadcn/ui components. Every theme path — generated, preset, saved, history restore — already flows through `applyTheme()`; this must be preserved.

**Major components and their v1.1 changes:**
1. `src/lib/tokens/schema.ts` — Source of truth; add 4 new fields with `.default()` for backward compat; keep `fontWeight`/`fontWeightBold` (cannot remove — present in all persisted themes and localStorage)
2. `src/lib/injector.ts` — Browser DOM side effects; add `--font-serif`, `--font-display` injection; change `loadGoogleFont` to accept `number[]` weights (dynamic, not hardcoded 300–900); add `--font-weight-body`/`--font-weight-heading` on `:root`
3. `src/app/api/generate/route.ts` — System prompt only; Zod schema propagation to LLM output is automatic via `zodOutputFormat`; add font taxonomy + allowlist to prompt
4. `src/lib/themes/presets.ts` — Remove shared `SHARED` typography constant; give each of 6 presets distinct typography with real Google Fonts names
5. `src/app/globals.css` + `src/app/layout.tsx` — Add `--font-serif`/`--font-display` to `@theme inline` block; add Lora as static SSR fallback for `--font-serif` via `next/font`
6. `src/lib/export/css-variables.ts` — Add typography token output to CSS export (currently exports colors only)

### Critical Pitfalls

1. **LLM hallucinating non-Google-Fonts names** — Commercial fonts (Neue Haas Grotesk, Graphik, GT Walsheim) appear in LLM training data but are not on Google Fonts; the `<link>` silently loads nothing and the browser falls back to generic with zero error signal. Mitigation: curated allowlist in system prompt (already partially present), plus runtime validation against a local font catalog copy with aesthetic-appropriate fallback.

2. **Schema extension breaking persisted localStorage themes** — Adding required fields to `typographySchema` causes old saved themes to fail Zod validation silently. Mitigation: all new fields must use `.default()`; existing `fontWeight`/`fontWeightBold` fields must not be removed or renamed.

3. **`next/font` vs. injector CSS variable conflict** — `layout.tsx` sets `--font-sans` via a class on `<body>`; the injector overrides it via inline style on `body`. This works by CSS specificity but produces a hydration warning in dev and a brief FOUF on first load. Mitigation: add `suppressHydrationWarning` to `<body>` in `layout.tsx`; accept FOUF as minor UX tradeoff.

4. **Font name case sensitivity causing silent 400 errors** — Google Fonts CSS2 API is case-sensitive; `"space grotesk"` returns 400, `"Space Grotesk"` works. LLM may output lowercase names depending on sentence position. Mitigation: add Title Case normalization in the injector before URL construction.

5. **Hardcoded all-weights request (300–900) loading unused font data** — Most fonts do not have all 7 weights; Google silently drops unavailable ones. Requesting all weights loads up to 1MB of font data per theme switch unnecessarily. Mitigation: construct weight array from actual token values (`[fontWeightBody, fontWeightHeading]`) instead of hardcoded string.

## Implications for Roadmap

Research confirms this is a well-scoped, additive milestone with a clear build order driven by type-system dependencies. All work lands in 6 existing files. Suggested phase structure:

### Phase 1: Schema Extension and Backward Compatibility
**Rationale:** TypeScript types propagate from the schema throughout the codebase. Every other change depends on new fields existing in `ThemeTokens`. This must be the first change made — before any other file is touched — or TypeScript errors cascade. Backward compat via `.default()` is the critical correctness constraint.
**Delivers:** Updated `typographySchema` with `fontFamilySerif`, `fontFamilyDisplay`, `fontWeightBody`, `fontWeightHeading` (all with `.default()`); existing `fontWeight`/`fontWeightBold` preserved; `fontWeightBody` min raised to 300 for WCAG legibility floor.
**Addresses:** Table-stakes schema requirement; WCAG weight minimum; localStorage backward compat.
**Avoids:** Schema migration pitfall (Pitfall 4 in PITFALLS.md).

### Phase 2: Preset Typography Personalization
**Rationale:** Presets must satisfy the updated schema before tests or browser verification can run. Updating presets immediately after schema change lets Phase 3 (injector) be verified in the browser by switching presets without needing a generated theme. Updating presets also removes the "all presets look like Inter" regression that v1.1 would otherwise ship with.
**Delivers:** All 6 presets (`slate`, `ember`, `frost`, `midnight`, `forest`, `rose`) with distinct `typography` objects using real Google Fonts names matched to their aesthetics; `SHARED` typography constant removed; preset fonts added to `layout.tsx` `next/font` declarations for pre-loading (no FOUF on preset switch).
**Addresses:** Preset monotony feature gap; offline fallback credibility.
**Avoids:** Preset font FOUF pitfall (Pitfall 9 in PITFALLS.md).

### Phase 3: Injector Enhancement
**Rationale:** With schema and presets in place, injector changes can be verified immediately by switching presets in the browser. This phase delivers the core runtime behavior: loading the right fonts at the right weights and injecting all new CSS variables.
**Delivers:** `loadGoogleFont` updated to accept `number[]` weights (not hardcoded 300–900); `applyTheme` extended to inject `--font-serif`, `--font-display`, `--font-weight-body`, `--font-weight-heading`; font name Title Case normalization added; `suppressHydrationWarning` added to `<body>` in `layout.tsx`.
**Addresses:** Dynamic weight loading; full CSS variable coverage; FOUF hydration warning suppression.
**Avoids:** Hardcoded weight request pitfall (Pitfall 5/11); case sensitivity pitfall (Pitfall 10); `next/font` conflict pitfall (Pitfall 3).

### Phase 4: LLM System Prompt and CSS Bridge
**Rationale:** Zod schema already propagates new fields to the LLM output automatically via `zodOutputFormat` — no route.ts logic changes needed. The system prompt update is semantic guidance only. CSS and layout changes can run in parallel with the prompt update since they have no shared dependency.
**Delivers:** System prompt updated with curated font taxonomy (18 aesthetic categories), allowlist of ~30 fonts, pairing rules, weight-to-aesthetic mapping, and italic heading guidance. `globals.css` `@theme inline` block extended with `--font-serif`/`--font-display`. `layout.tsx` adds Lora as static serif fallback.
**Addresses:** LLM hallucination mitigation (allowlist); font taxonomy for reliable aesthetic-to-font mapping; italic heading support.
**Avoids:** Hallucination pitfall (Pitfall 1); weight availability pitfall (Pitfall 2).

### Phase 5: CSS Export and Runtime Validation
**Rationale:** CSS export fix is non-blocking but low cost; users currently get incomplete exports (colors only, no typography). Runtime allowlist validation with graceful fallback is the second layer of defense against hallucinated font names. Both are P2 quality improvements that can ship in the same milestone if effort allows.
**Delivers:** `css-variables.ts` updated to include typography tokens in export; runtime font name validation against local catalog copy with aesthetic-appropriate fallback when validation fails; logging when fallback fires.
**Addresses:** Export completeness; silent font degradation defense.
**Avoids:** Silent fallback-to-generic-font pitfall (Pitfall 1, second layer of defense).

### Phase Ordering Rationale

- Schema must come first because TypeScript propagates types to all consumers; wrong order causes cascading errors that obscure what is actually broken.
- Presets before injector because preset switching is the fastest browser verification path for injector changes — no LLM call required.
- Injector before system prompt because the injector delivers the behavior the system prompt is designed to produce; verifying them together is cleaner than verifying separately.
- CSS/layout in parallel with system prompt because they share no dependencies with each other.
- Export and validation last because they are polish, not functionality — the core feature works without them.

### Research Flags

Phases with standard patterns (research phase not needed):
- **Phase 1 (Schema):** Zod additive extension with `.default()` is well-documented; the exact pattern is already in use in this codebase for the API route schema extension.
- **Phase 2 (Presets):** Data update to static objects against known font names; no new patterns.
- **Phase 3 (Injector):** CSS variable + `<link>` injection is the established pattern; already working for `--font-sans`; changes are extensions of existing code with verified behavior.
- **Phase 4 (System Prompt + CSS):** Prompt engineering with a defined taxonomy; CSS variable additions to `@theme inline` follow the existing pattern exactly.
- **Phase 5 (Export + Validation):** Serialization and allowlist lookup; standard patterns.

No phases in this milestone require `/gsd:research-phase`. All patterns are either already implemented in this codebase or directly documented in official sources cited below.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All decisions derived from direct codebase inspection and official Next.js, Google Fonts, and Tailwind docs. No new packages means no adoption risk. |
| Features | MEDIUM-HIGH | Table stakes are clear and unambiguous. Font taxonomy aesthetic-to-font mappings are community-sourced (Typewolf, Adobe, Figma) and MEDIUM confidence for niche aesthetics; well-established pairings (Playfair Display + Inter, Cormorant + DM Sans) are HIGH confidence. |
| Architecture | HIGH | All findings from direct source file inspection. Build order is deterministic from TypeScript dependency graph. No inference required. |
| Pitfalls | HIGH | Web-verified for font API behavior (Google official docs), schema migration (Zod docs + codebase), WCAG (W3C specification). Next.js-specific font variable interaction is MEDIUM (community discussion + codebase inspection confirming behavior). |

**Overall confidence:** HIGH

### Gaps to Address

- **Font catalog for runtime validation:** The Google Fonts Developer API can supply a static family-name array at build time for hallucination defense. Research confirms the API exists and the approach is correct, but the implementation detail (build step vs. bundled JSON vs. lazy fetch) should be decided at Phase 5 plan time. Recommendation: bundle a minified JSON array of valid family names generated at build time or checked into the repo.
- **Italic axis URL construction:** Loading an italic variant requires a different Google Fonts URL format (`ital,wght@1,400` vs `wght@400`). Research documents this correctly in FEATURES.md. The Phase 3 plan must explicitly handle this conditional URL construction — it is easy to overlook and omitting it means italic headings silently render non-italic.
- **CSS variable naming: `--font-heading`/`--font-body` vs. `--font-serif`/`--font-display`:** FEATURES.md uses `headingFontFamily`/`bodyFontFamily` as token field names; ARCHITECTURE.md uses `fontFamilySerif`/`fontFamilyDisplay`. These must be reconciled before Phase 1 begins. Recommendation: use `fontFamilySerif`/`fontFamilyDisplay` as token fields (consistent with existing `fontFamilySans`/`fontFamilyMono` naming) and `--font-serif`/`--font-display` as CSS variable names (consistent with what Tailwind and shadcn/ui expect).

## Sources

### Primary (HIGH confidence)
- Direct codebase inspection — `src/lib/injector.ts`, `src/lib/tokens/schema.ts`, `src/app/api/generate/route.ts`, `src/lib/themes/presets.ts`, `src/store/theme-store.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/lib/export/css-variables.ts`
- [Next.js Font Optimization docs](https://nextjs.org/docs/app/getting-started/fonts) — `next/font` build-time constraint, GDPR, FOUC behavior
- [Google Fonts CSS API v2 docs](https://developers.google.com/fonts/docs/css2) — URL format, `wght@` syntax, `display=swap`, combined family requests, silent weight fallback behavior
- [Google Fonts Developer API docs](https://developers.google.com/fonts/docs/developer_api) — font catalog with variant metadata for build-time allowlist generation
- [WCAG 2.1 SC 1.4.3 Contrast Minimum](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html) — thin font weight warnings and legibility guidance
- [Tailwind v4 Theme docs](https://tailwindcss.com/docs/theme) — `@theme inline` CSS variable bridge behavior
- [vercel/next.js discussion #51358](https://github.com/vercel/next.js/discussions/51358) — dynamic `<link>` injection as the confirmed working pattern for runtime fonts in Next.js

### Secondary (MEDIUM confidence)
- [Typewolf Google Fonts curated collection 2026](https://www.typewolf.com/google-fonts) — font taxonomy aesthetic mappings and pairing recommendations
- [Adobe Design font pairing principles](https://adobe.design/stories/leading-design/three-secrets-to-font-pairing) — contrast, shared personality, neutral/expressive rules
- [brand.yml LLM typography prompting guide](https://posit-dev.github.io/brand-yml/articles/llm-brand-yml-prompt/) — structured prompt patterns for LLM font selection
- [WebAIM Typefaces and Fonts](https://webaim.org/techniques/fonts/) — practical weight legibility guidance for accessible typography
- [Google Fonts GDPR compliance analysis](https://usercentrics.com/knowledge-hub/google-fonts-gdpr-compliant/) — Munich ruling implications; IP transfer risk for EU users
- [Max Halford — LLM font identification research](https://maxhalford.github.io/blog/llm-font-identification/) — evidence that LLMs are unreliable at open-ended font identification; supports curated allowlist approach
- [Figma font pairings resource library](https://www.figma.com/resource-library/font-pairings/) — industry pairing patterns cross-referenced against taxonomy

### Tertiary (informational)
- [Penn State accessibility / thin font warning](https://accessibility.psu.edu/2021/10/beware-light-weight-fonts/) — weight 100-200 legibility risk at body sizes; informs 300-minimum Zod constraint
- [Leadpages best Google fonts pairings 2025](https://www.leadpages.com/blog/best-google-fonts) — community pairing consensus cross-check

---
*Research completed: 2026-03-27*
*Ready for roadmap: yes*

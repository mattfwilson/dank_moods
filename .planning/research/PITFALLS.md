# Pitfalls Research

**Domain:** Typography Intelligence — LLM font selection + Google Fonts dynamic loading in a Next.js 15 / Vercel moodboard app
**Project:** Moodboard Studio v1.1
**Researched:** 2026-03-27
**Confidence:** HIGH (web-verified) for font API behavior, schema migration, and WCAG; MEDIUM for Next.js-specific font variable interaction details

---

## Critical Pitfalls

Mistakes that cause broken font rendering, FOUC, or silent theme corruption in this specific integration.

---

### Pitfall 1: LLM Hallucinating Google Fonts Family Names

**What goes wrong:**
The LLM outputs a font family name that does not exist on Google Fonts — e.g., `"Neue Haas Grotesk, sans-serif"`, `"San Francisco, sans-serif"`, `"Graphik, sans-serif"`, or `"GT Walsheim, sans-serif"`. These are real, popular commercial typefaces the LLM knows from training data but which are not available on Google Fonts. The `loadGoogleFont()` function in `injector.ts` constructs a CSS2 API URL with the name, Google returns a 400 or silently returns an empty stylesheet, the `<link>` element has its `href` set with no error thrown, the font-family CSS variable is set to the hallucinated name, and the browser renders the fallback generic instead — with zero error signal to the app.

**Why it happens:**
The LLM training corpus contains references to thousands of typefaces across licensing tiers. The model conflates "fonts it knows about" with "fonts available on Google Fonts." This is especially likely for aesthetic moods that call for premium-tier fonts (editorial, luxury, brutalist) because those aesthetics are associated with licensed commercial fonts the LLM knows well but which are not on Google Fonts.

The current system prompt in `route.ts` already mitigates this by providing a curated list of valid Google Fonts per aesthetic category. This is the right pattern. But the mitigation is brittle: the LLM can still pick adjacent-sounding names, ignore the list under certain prompt pressures, or output a font name with a spelling variant (e.g., `"Cormorant"` vs `"Cormorant Garamond"`) that resolves differently on the API.

**How to avoid:**
- Keep the curated allow-list in the system prompt as the primary defense. This is already implemented and working.
- Add post-generation validation: after the LLM outputs `fontFamilySans` and `fontFamilyMono`, extract the font family name (the first name before the comma) and check it against a local copy of the Google Fonts catalog. The Developer API (`https://www.googleapis.com/webfonts/v1/webfonts?key=API_KEY`) returns all ~1,500 families. Store a minified family-name array at build time.
- If the name is not found in the local catalog, fall back to a known safe font from the same aesthetic category (e.g., if "Neue Haas Grotesk" fails, fall back to "Space Grotesk" for modern/geometric).
- Never silently swallow a bad font name — log it and apply the fallback so the team can update the allow-list.

**Warning signs:**
- Font loads in dev (because the system prompt is working) but occasional user reports of "generic-looking fonts" in production
- The `<link>` for the font is present in DevTools but the Network tab shows the Google Fonts URL returned an empty or 400 response
- The rendered font matches the browser's default sans-serif but the CSS variable shows a named font family

**Phase to address:** v1.1 — LLM prompt + font validation layer (schema extension task)

---

### Pitfall 2: Google Fonts API Silently Ignoring Unavailable Weight Variants

**What goes wrong:**
The current `injector.ts` requests every font at `wght@300;400;500;600;700;800;900`. Many Google Fonts do not have all these weights. Google's CSS2 API does not return a 400 error for unsupported weights — it silently drops the unavailable weights and returns CSS only for what exists. For example, `Cormorant Garamond` does not have weight 800 or 900. `Oswald` does not have weights 500 or 600. If the LLM outputs `fontWeight: 800` for a theme using `Cormorant Garamond`, the browser will not find weight 800 and will apply font-weight synthesis (faux bold) or fall back to the nearest available weight — producing a different visual result than intended.

The deeper problem: if the theme token sets `fontWeight: 800` but the font only goes to 700, the CSS variable `--font-weight: 800` is applied and `font-weight: 800` is used in components, but the browser silently renders weight 700 with synthetic bolding that looks wrong.

**Why it happens:**
The injector requests a broad weight range assuming all fonts are variable or have all weights. The LLM is instructed to choose weight values without knowing which weights are available for the specific font it chose.

**How to avoid:**
- Store weight availability alongside the font catalog. The Google Fonts Developer API response includes `variants` per family (e.g., `["300","regular","700","italic","300italic"]`). Use this to validate that the LLM's chosen `fontWeight` and `fontWeightBold` are available for the chosen font.
- In the LLM system prompt, constrain weight choices: for most display fonts, only 400 and 700 are guaranteed safe. The prompt should say "choose weights that are available for the font — prefer 400/700 unless the aesthetic specifically demands lighter/heavier weights."
- In the injector, only request weights that the font actually supports rather than a blanket 300–900 range. This also reduces the size of the Google Fonts CSS response.

**Warning signs:**
- Fonts rendering with oddly bold or thin strokes despite the correct weight number in DevTools
- The Google Fonts URL in Network tab shows a `?family=FontName:wght@300;400...` but the returned CSS only contains `@font-face` blocks for some weights

**Phase to address:** v1.1 — font loading + weight guardrails task

---

### Pitfall 3: `next/font` CSS Variable Conflict with Dynamic `injector.ts` Injection

**What goes wrong:**
`layout.tsx` uses `next/font/google` to load Inter, JetBrains Mono, and Urbanist at build time, assigning them to CSS variables `--font-sans`, `--font-mono`, and `--font-display` on the `<html>` element via class names (e.g., `inter.variable`). The `applyTheme()` function in `injector.ts` overrides `--font-sans` and `--font-mono` by calling `document.body.style.setProperty("--font-sans", ...)`.

This creates a CSS specificity conflict. The `next/font` variable is set via a class on `<html>`, which becomes part of the cascade at the `:root`/class level. The `body.style.setProperty` sets the variable inline on `<body>`, which is a descendant of `<html>`. Inline styles have higher specificity than class-based declarations, so the injector's value wins on `<body>` and its descendants. This works by accident, not by design.

The real problem: on Next.js App Router, `next/font` is expected to be the authoritative font mechanism. When you manually inject `--font-sans` on `body`, you bypass the SSR-rendered font class, creating an inconsistency between the server render (which has `inter.variable` class → Inter) and the client after hydration (which has the dynamically injected font). This produces a hydration warning in development and a FOUF (flash of unstyled font) on first load because the SSR-rendered HTML uses the static `next/font` font until the client injector runs.

**How to avoid:**
- The injector already correctly sets variables on `document.body` rather than `document.documentElement` — this means the dynamic font overrides the static `next/font` font for body content (the intent). This is the correct approach for this use case.
- Add `suppressHydrationWarning` to the `<body>` tag in `layout.tsx` to suppress the hydration mismatch warning that arises from the server/client font variable difference.
- Explicitly document in code comments that the `next/font` loaded fonts (Inter, JetBrains Mono) serve as both the SSR fallback and the default preset fonts. Dynamic injection overrides them for generated themes but always falls back to them if font loading fails.
- For the FOUF: accept it as a minor UX trade-off for dynamic font selection, or show a brief loading state when a theme with a non-default font is first applied.

**Warning signs:**
- Hydration warning in dev console: "Prop `style` did not match"
- Font briefly shows as Inter on page load before switching to the theme font
- CSS DevTools showing `--font-sans` set at both `html` level (via class) and `body` level (inline)

**Phase to address:** v1.1 — injector update + layout.tsx adjustment

---

### Pitfall 4: Zod Schema Extension Breaking Existing Persisted Themes

**What goes wrong:**
The current `typographySchema` does not include explicit heading/body font family fields with semantic names or minimum weight constraints. When the schema is extended for v1.1 (e.g., adding `fontFamilyHeading` or making `fontWeight` a constrained enum), existing saved themes in localStorage will fail the new Zod schema because they were saved under the old schema.

The `loadPersistedData()` function in `theme-store.ts` uses `JSON.parse` directly without schema validation. If it passes raw parsed data to a function that expects the new schema, TypeScript may not catch the mismatch at runtime.

The more subtle problem: if the schema makes new fields required (not `.optional()`), themes saved under v1.0 (including the six built-in presets, which use `fontFamilySans: "Inter, system-ui, sans-serif"`) will fail validation. If validation happens at `applyTheme()` time, the app silently does nothing.

**Why it happens:**
Schema migrations for localStorage data are rarely planned in advance. Zod schemas are commonly extended by adding required fields without considering backward compatibility. The preset themes in `presets.ts` use the SHARED typography object — when that is updated, all presets change together. But saved themes in localStorage were serialized from the old schema and have no migration path.

**How to avoid:**
- Add all new typography fields to the schema as `.optional()` first. Apply defaults in the injector/apply logic: `tokens.typography.fontFamilyHeading ?? tokens.typography.fontFamilySans`. This means old saved themes continue to work with sensible defaults.
- If fields later become required, write a one-time migration in `loadPersistedData()` that transforms old-format data to new-format before storing back to localStorage.
- Do not add new required fields to `typographySchema` without a migration plan for the six built-in presets AND existing localStorage data.
- The Zod `extend()` pattern used in the API route (`themeTokensSchema.extend({ narrative: ... })`) is the correct model: extend non-destructively.
- When the schema version changes materially, consider adding a `schemaVersion` field to the serialized theme object in localStorage, defaulting to `1` when absent, and reading the version to decide which migration to apply.

**Warning signs:**
- New field added as `z.string()` (required) rather than `z.string().optional()`
- `loadPersistedData()` does not validate parsed data against the current schema
- The six preset themes in `presets.ts` are not updated alongside the schema change

**Phase to address:** v1.1 — schema extension task (must be the very first change, before any other code touches the schema)

---

### Pitfall 5: Google Fonts Link Injection Creating FOUF on Theme Switch

**What goes wrong:**
When a user switches from one generated theme (using e.g. `Playfair Display`) to another (using e.g. `Space Grotesk`), the `loadGoogleFont()` function in `injector.ts` checks `if (link.href !== url)` and updates the `href`. The browser then makes a new network request to Google Fonts. Until that request completes and the font is available, the browser renders with the fallback generic font (`serif` or `sans-serif`). On a slow connection, this flash can last 500ms–2s.

The font `display: swap` parameter in the Google Fonts URL means the browser displays the fallback while loading, which is correct for initial page load but creates a jarring swap effect during interactive theme switching.

**Why it happens:**
The `display=swap` parameter is correct for initial load but not ideal for dynamic switching scenarios where the user expects an immediate visual update.

**How to avoid:**
- Preload the font stylesheet (and trigger font download) before applying the theme to the DOM. Load the font, wait for `document.fonts.ready` or listen to `FontFaceSet.load()`, then apply the theme variables in a single operation.
- Use `display=block` for dynamically injected fonts during an active user-triggered theme switch. This shows blank text rather than the wrong font, but the blank period is shorter than the swap period in practice.
- Alternatively, accept the FOUF as a minor UX cost and show a brief loading state in the theme switcher UI while the font loads.
- Cache: if the same font family has been loaded before in the session (the `<link>` tag exists with the correct `href`), the browser cache should serve it instantly on the second visit. No additional work needed.

**Warning signs:**
- Font briefly shows as a serif or sans-serif generic during theme switching
- The Network tab shows the Google Fonts CSS URL being re-fetched on every theme switch

**Phase to address:** v1.1 — injector update (loading strategy)

---

### Pitfall 6: CSS Variable Scoped to `body` Not Picked Up by Components Rendered Outside `body`

**What goes wrong:**
`injector.ts` sets `--font-sans` and `--font-mono` on `document.body` (not `document.documentElement`). shadcn/ui components are designed to look up `--font-sans` from the `:root` or `html` element via inheritance. Since `body` is a descendant of `html`, setting the variable on `body` works for all body-rendered content via CSS inheritance.

However, portals (dialogs, dropdowns, tooltips rendered via `document.body.appendChild`) still work because they are appended to `body`. The risk is with any component that uses `getComputedStyle(document.documentElement)` to read the variable programmatically — they will get the `next/font` value (from the `html` class), not the injected theme value (from `body`'s inline style).

A secondary risk: if any future component attaches a portal to `document.head` or an element above `body`, the font variable inheritance chain would break.

**How to avoid:**
- Consider moving font-variable injection to `document.documentElement` (`:root`) instead of `document.body`. This is consistent with where color variables are injected (in `applyShadcnColorSet`). The only reason for `body` is to give it higher specificity than the `next/font` class on `html` — but since inline styles always win over class-based cascade, moving to `documentElement` with inline style would also win.
- Alternatively, explicitly set `--font-sans` on `:root` instead of `body` and accept that `next/font`'s class-based variable is superseded by the inline style on the root element.

**Warning signs:**
- Font variable reads correctly in component rendering but wrong value retrieved via `getComputedStyle(document.documentElement).getPropertyValue('--font-sans')`
- Dialogs or tooltips using a different font family than the main content

**Phase to address:** v1.1 — injector review during implementation

---

### Pitfall 7: Google Fonts Privacy/GDPR Issue in Production

**What goes wrong:**
The `loadGoogleFont()` function dynamically injects `<link>` tags pointing to `fonts.googleapis.com`. This causes the user's browser to make a request to Google servers, transferring the user's IP address to Google. Multiple EU courts (notably the Munich ruling) have determined this constitutes a GDPR violation when no explicit user consent is obtained, because the IP transfer is not "strictly necessary" and self-hosting is a readily available alternative.

For a personal tool deployed on Vercel with no EU users, this is low practical risk. However, if the app is ever shared or made publicly accessible, this becomes a compliance exposure.

**Why it happens:**
Dynamic font loading via `<link>` tags is the standard approach for runtime font selection, but it inherently involves a third-party network request.

**How to avoid:**
- For this personal tool, the risk is acceptable given the use case. Document it explicitly.
- If the app is ever made public, the mitigation is to use Next.js's `next/font/google` for all fonts — which downloads and self-hosts them at build time with no runtime Google request. However, `next/font` requires knowing the fonts at build time, which conflicts with the dynamic LLM-driven font selection in this milestone.
- A hybrid approach: use `next/font` for the whitelist of allowed fonts (pre-load all ~30 fonts from the system prompt's curated list at build time) and serve them locally. This eliminates runtime Google requests entirely while still supporting all fonts the LLM can choose from.

**Warning signs:**
- App is shared publicly without reviewing the Google Fonts privacy implication
- No mention of the third-party font request in any privacy policy or terms

**Phase to address:** v1.1 — document as known limitation; v2.0 — migrate to self-hosted if app goes public

---

## Moderate Pitfalls

Issues that add debugging time but don't break the feature entirely.

---

### Pitfall 8: Font Weight Below 300 Violating WCAG Legibility at Small Sizes

**What goes wrong:**
The LLM may choose `fontWeight: 100` or `fontWeight: 200` for "airy" or "ethereal" themes. WCAG 2.1 does not specify a minimum numeric font weight, but it explicitly warns that fonts with "extraordinarily thin strokes" require much higher contrast ratios than standard weights to be legible. At weight 100 or 200, body text at 14–16px fails practical legibility even if the color contrast ratio technically passes 4.5:1.

The current Zod schema allows `fontWeight` from 100 to 900 (`z.number().int().min(100).max(900)`). Nothing prevents the LLM from outputting 100.

**Why it happens:**
"Airy," "minimal," "luxury," and "editorial" aesthetic prompts commonly elicit ultra-thin weights in the LLM because these aesthetics are genuinely associated with thin typography in high-end design. The LLM is aesthetically correct but practically inaccessible.

**How to avoid:**
- Clamp the minimum allowed `fontWeight` in the Zod schema to 300: `z.number().int().min(300).max(900)`. This prevents 100 and 200 at schema validation time.
- In the system prompt, add a guardrail: "fontWeight must be 300 or higher to maintain legibility."
- If an "airy" aesthetic genuinely calls for lighter weights, allow weight 300 only if `fontSizeBase` is 18px or larger (large text has a more lenient contrast requirement under WCAG 1.4.3).
- Post-generation: if `fontWeight < 300` and `fontSizeBase` is 16px or smaller, override to 300.

**Warning signs:**
- Generated themes with "airy," "gossamer," "ethereal," or "luxury" prompts rendering body text that looks faint or washed out
- `fontWeight` values of 100 or 200 appearing in generated themes

**Phase to address:** v1.1 — Zod schema update (raise min to 300) + system prompt guardrail

---

### Pitfall 9: Preset Themes Using System Fonts No Longer Matching Their Aesthetic

**What goes wrong:**
All six preset themes (slate, ember, frost, midnight, forest, rose) use the SHARED typography object: `fontFamilySans: "Inter, system-ui, sans-serif"`. These presets were designed with Inter as the typography. When v1.1 adds font intelligence to the schema, the presets will either (a) continue to use Inter (no change), or (b) be updated to use Google Fonts that match their aesthetic.

If option (b) — updating presets to use specific Google Fonts — the presets now trigger Google Fonts network requests on every preset switch. If those fonts are not pre-loaded (e.g., not in `layout.tsx`'s `next/font` declarations), users switching to the Midnight preset will see a FOUF as Space Grotesk or Crimson Pro loads.

If option (a) — leaving presets as-is — there's a visible quality gap between generated themes (which have distinctive fonts) and preset themes (which all look identical typographically). This makes presets feel second-class and undercuts the UX.

**Why it happens:**
The SHARED object was a practical decision to avoid repetition in preset definitions. v1.1 adds font semantics that the shared object wasn't designed to carry.

**How to avoid:**
- Give each preset its own typography object in v1.1 with a distinctive font that matches its aesthetic (e.g., `midnight` gets `Crimson Pro` or `Space Grotesk`, `ember` gets `Lora` or `Raleway`).
- For the fonts used by presets, add them to `layout.tsx`'s `next/font` declarations so they are pre-loaded at build time — no runtime FOUF.
- The current system prompt's curated font list is the correct reference for assigning preset fonts. Match fonts from that list to preset aesthetics.

**Warning signs:**
- All preset themes render in Inter after v1.1 ships (typographic monotony)
- Preset-to-generated theme switching shows a jarring font change in both directions

**Phase to address:** v1.1 — preset theme updates task

---

### Pitfall 10: Google Fonts URL Case Sensitivity Causing Silent 400 Errors

**What goes wrong:**
The Google Fonts CSS2 API is case-sensitive on font family names. `"space grotesk"` returns a 400 error; `"Space Grotesk"` works. The LLM may output font names in various cases depending on how the prompt presents them. If the LLM outputs `"space grotesk, sans-serif"` (lowercase), `loadGoogleFont()` passes this to `encodeURIComponent()` and constructs an invalid URL. The `<link>` element is created and appended but loads nothing. The browser uses the generic fallback silently.

**Why it happens:**
The LLM is generating text — it may lowercase font names based on sentence position, pattern matching, or inconsistency in training data. The injector does not normalize the font name case before constructing the URL.

**How to avoid:**
- Normalize font family names to Title Case before constructing the Google Fonts URL. Split on spaces, capitalize each word, rejoin.
- Test the URL directly in a browser during development to verify the Google Fonts response before trusting the `<link>` injection.
- In the system prompt, the curated font list already presents names in correct Title Case — the LLM should follow this format. But add a normalization step in the injector as defense-in-depth.

**Warning signs:**
- Font names in generated themes appearing in lowercase
- The Google Fonts URL in Network tab showing lowercase font names returning 400

**Phase to address:** v1.1 — injector hardening (trivial fix, add to checklist)

---

### Pitfall 11: Requesting Weight Ranges That Trigger Google Fonts Variant Fallback

**What goes wrong:**
The injector requests `wght@300;400;500;600;700;800;900` for every font. For fonts that are variable (e.g., `Inter`, `Space Grotesk`), this works correctly — the variable font covers the full range. For static fonts (e.g., `Lora`, `Oswald`), Google Fonts serves separate `@font-face` blocks only for weights the font actually has. Weights not available are silently omitted from the CSS response.

This is not a breakage (see Pitfall 2) but it does mean the font payload is larger than necessary when many weights are requested but few are available.

**How to avoid:**
- Request only the weights actually used by the theme tokens. The theme specifies `fontWeight` and `fontWeightBold` — request only those two (plus optionally `400` as a safe baseline). The injector can construct `wght@${fontWeight};${fontWeightBold}` dynamically.
- For mono fonts, the token only uses `fontWeight: 400` and `fontWeightBold: 700` — request `wght@400;700` rather than the current `400;500;700`.

**Warning signs:**
- Network tab showing large CSS payloads from Google Fonts with many unused `@font-face` blocks
- Users on slow connections waiting for font requests that load weights never used by the theme

**Phase to address:** v1.1 — injector optimization (secondary concern, do after core loading works)

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Requesting all weights (300–900) for every font | Simpler injector code | Larger CSS payload; non-variable fonts serve empty blocks for missing weights | MVP only — replace with per-theme weight request |
| No font catalog validation (trusting system prompt allow-list) | No build-time data dependency | Occasional hallucinated font names reach production | Acceptable until user reports accumulate — add validation in v1.2 |
| Setting `--font-sans` on `body` rather than `:root` | Overrides `next/font` class without explicit `!important` | Subtle specificity dependency; breaks if `next/font` changes its injection point | Acceptable — document the dependency clearly |
| All presets sharing one SHARED typography object | Less code, consistent fallback | Typographic monotony across presets in v1.1 | Never for v1.1 — give each preset its own font |
| Google Fonts loaded at runtime via `<link>` (vs `next/font` at build) | Required for dynamic LLM-driven font selection | GDPR exposure; FOUF on first load | Acceptable for personal tool; reconsider if app goes public |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Google Fonts CSS2 API | Requesting unsupported weights causes client-side confusion (browser renders wrong weight) | Validate weights against font catalog; request only available/needed weights |
| Google Fonts CSS2 API | Font name case mismatch returns 400 silently | Normalize font names to Title Case before URL construction |
| `next/font` + dynamic injection | Assuming `next/font` variable is overridable by CSS class changes | Override via inline style on `body` (already done) or on `:root` |
| Zod schema extension | Adding required fields breaks old localStorage data | Use `.optional()` for new fields; add migration in `loadPersistedData()` |
| shadcn/ui `--font-sans` | Overriding the variable at the wrong DOM level causes inconsistent inheritance | Set on `body` via inline style for dynamic fonts; set on `:root` for color tokens |
| Google Fonts privacy | `<link>` tag sends user IP to Google servers | Acceptable for personal tool; use `next/font/google` for self-hosting if app goes public |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Injecting a new Google Fonts `<link>` on every theme switch | Font FOUF on every switch; repeated network requests | Check `link.href !== url` before updating (already in injector) | Every theme switch without the href check |
| Requesting 7 weights per font for all fonts in the allow-list | Large CSS payload (~10KB per font instead of ~2KB) | Request only `fontWeight` and `fontWeightBold` values from the token | Always noticeable on mobile/slow connections |
| Loading Google Fonts for both sans and mono on every `applyTheme()` call | Duplicate network requests if the font hasn't changed | Cache last-loaded font name per link ID (already mitigated by `link.href !== url` check) | Not a problem unless injector guard is removed |

---

## "Looks Done But Isn't" Checklist

- [ ] **Font validation:** Font loads correctly in dev (where the allow-list is effective) — verify by intentionally using a hallucinated name and confirming the fallback fires
- [ ] **Weight availability:** Theme renders correctly at the specified `fontWeight` — verify with a font that doesn't have all weights (e.g., `Cormorant Garamond` at weight 800)
- [ ] **Preset fonts:** All six presets have distinct fonts assigned, not just SHARED → Inter — verify by switching between presets in the UI
- [ ] **Schema migration:** Saved themes from v1.0 still load and apply correctly after schema extension — verify by saving a theme, deploying the new schema, and reloading
- [ ] **Hydration warning suppression:** No hydration warnings in dev console after `--font-sans` injection — verify with `suppressHydrationWarning` on `<body>`
- [ ] **WCAG weight floor:** No generated theme uses `fontWeight < 300` — verify by prompting for "ultra-airy" or "gossamer" theme and confirming clamping fires

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| LLM hallucinated font names in production | LOW | Add font catalog validation; deploy fix; no data migration needed |
| Schema migration broke saved themes | MEDIUM | Write migration in `loadPersistedData()`; deploy; old data transforms on next load |
| FOUF on preset switch (fonts not pre-loaded) | LOW | Add affected fonts to `layout.tsx` `next/font` declarations; deploy |
| Font weight too thin (`fontWeight: 100`) reached UI | LOW | Raise Zod schema min to 300; redeploy; no stored data affected (fontWeight is not persisted separately) |
| Google Fonts 400 errors silently degrading to generic font | LOW | Add font name normalization (Title Case) + catalog check; deploy |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| LLM hallucinating font names | v1.1 — schema + validation task | Prompt with known-bad font name; confirm fallback fires, not silent degradation |
| Weight variants not available for chosen font | v1.1 — injector + system prompt update | Test `Cormorant Garamond` at weight 800; confirm no faux-bold artifact |
| `next/font` vs. injector CSS variable conflict | v1.1 — injector + layout.tsx | Check DevTools for correct `--font-sans` value at `body` level; no hydration warning |
| Schema extension breaking saved themes | v1.1 — schema task (first change) | Save a theme pre-migration; confirm it loads post-schema-change |
| FOUF on theme font switch | v1.1 — injector loading strategy | Switch themes on throttled network; measure visible blank/fallback period |
| `body` vs. `:root` scoping for font variables | v1.1 — injector review | Verify `getComputedStyle(document.documentElement)` returns correct font value |
| Google Fonts GDPR exposure | Document now; v2.0 if app goes public | Confirm no `fonts.googleapis.com` requests if self-hosting is added |
| Font weight < 300 in generated themes | v1.1 — Zod schema (min: 300) | Prompt for "airy/ethereal" theme; confirm `fontWeight >= 300` in output |
| Preset themes using Inter after v1.1 | v1.1 — preset update task | All six presets render with distinct fonts in the theme browser |
| Font name case mismatch (400 error) | v1.1 — injector normalization | Test with lowercase font name; confirm Title Case normalization fires |

---

## Sources

- Google Fonts CSS2 API documentation — font name case sensitivity, weight request syntax, 400 error behavior: https://developers.google.com/fonts/docs/css2 — HIGH confidence (official docs)
- Google Fonts troubleshooting guide — missing font families, invalid weight requests: https://developers.google.com/fonts/docs/troubleshooting — HIGH confidence (official docs)
- Google Fonts Developer API — font catalog with variant metadata: https://developers.google.com/fonts/docs/developer_api — HIGH confidence (official docs)
- WCAG 2.1 SC 1.4.3 Contrast (Minimum) — thin font weight warnings: https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html — HIGH confidence (W3C specification)
- WCAG 3 font characteristics contrast method — explicit thin-stroke guidance: https://www.w3.org/WAI/GL/WCAG3/2020/methods/font-characteristics-contrast/ — HIGH confidence (W3C draft)
- WebAIM Typefaces and Fonts — practical weight legibility guidance: https://webaim.org/techniques/fonts/ — HIGH confidence (authoritative accessibility reference)
- Next.js font optimization documentation — `next/font/google` self-hosting, GDPR, FOUC: https://nextjs.org/docs/app/getting-started/fonts — HIGH confidence (official docs)
- Next.js FOUC discussion — dynamic font injection and hydration mismatch patterns: https://github.com/vercel/next.js/discussions/62912 — MEDIUM confidence (community discussion, multiple verified)
- Google Fonts GDPR compliance — Munich ruling, IP transfer, `next/font` as mitigation: https://usercentrics.com/knowledge-hub/google-fonts-gdpr-compliant/ — MEDIUM confidence (legal analysis, verify with counsel for any public deployment)
- shadcn/ui font management — CSS variable injection point (`html` vs `body`): https://deepwiki.com/shadcn-ui/ui/7.3-font-management — MEDIUM confidence (third-party analysis)
- Existing codebase analysis — `src/lib/injector.ts`, `src/lib/tokens/schema.ts`, `src/app/layout.tsx`, `src/lib/themes/presets.ts`, `src/app/api/generate/route.ts` — HIGH confidence (direct code inspection)

---
*Pitfalls research for: Typography Intelligence in Moodboard Studio v1.1*
*Researched: 2026-03-27*

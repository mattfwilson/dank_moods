# Feature Research: Typography Intelligence (v1.1)

**Domain:** LLM-driven font selection for a UI theme generator (Google Fonts, aesthetic reasoning)
**Researched:** 2026-03-27
**Confidence:** MEDIUM-HIGH (font taxonomy from multiple verified sources; LLM prompt strategy from training knowledge + limited direct examples; accessibility rules from W3C/WCAG sources)

---

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist given the milestone goal. Missing these = the feature feels half-baked.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| LLM selects serif vs sans-serif based on aesthetic | Core v1.1 goal; without this the LLM is just picking colors while ignoring half the visual system | LOW | Add to `typographySchema`: `fontType: z.enum(["serif", "sans-serif", "monospace"])` |
| LLM outputs a specific Google Fonts family name for headings | Users expect named fonts they can reference and reuse; "serif font" is not actionable | LOW | Schema field: `headingFontFamily: z.string()` with Google Fonts name exactly |
| LLM outputs a specific Google Fonts family name for body text | Same as above — generic font stacks were fine for v1.0 but are not for v1.1 | LOW | Schema field: `bodyFontFamily: z.string()` — must be a real Google Fonts name |
| App dynamically loads selected Google Fonts at runtime | A font name in tokens is useless unless it actually renders; dynamic loading is the delivery mechanism | MEDIUM | Google Fonts CSS API v2: `https://fonts.googleapis.com/css2?family=Name:wght@400;700` — insert `<link>` into `<head>` |
| LLM selects font weights appropriate to the aesthetic | Weight alone conveys massive amounts of mood; "airy" at weight 800 is incoherent | LOW | Schema fields: `headingFontWeight: z.number().int()` and `bodyFontWeight: z.number().int()` with enum-style constraints |
| Minimum readable body weight enforced (no sub-300 for body) | Weights 100-200 are nearly illegible for body text; violates WCAG spirit even if not letter | LOW | Zod validation: body weight min 300; heading weight min 300 (100-200 only acceptable for decorative display) |
| Fallback font stack in CSS if Google Fonts fails to load | Network errors are real; font flash/FOUT without fallback looks broken | LOW | Always append system fallback: `"Playfair Display", Georgia, serif` or `"Inter", system-ui, sans-serif` |

### Differentiators (Competitive Advantage)

Features that go beyond the basic requirement and make the typography feel intentional and intelligent.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Italic heading style as LLM output | Some aesthetics (editorial, romantic, fashion) use italic as the default heading style, not as emphasis — this is a strong differentiator and visually striking | LOW | Schema field: `headingFontStyle: z.enum(["normal", "italic"])`. Fonts with strong italics: Playfair Display, Cormorant Garamond, Lora, Fraunces |
| Aesthetic taxonomy baked into system prompt | Rather than asking the LLM to "pick a font," give it a curated map of aesthetics → font families. This improves reliability dramatically by constraining hallucination to a known-good list | MEDIUM | Include the taxonomy table (see below) directly in the LLM system prompt |
| LLM explains font choice in theme narrative | "I chose Cormorant Garamond for its high-contrast strokes which reinforce the luxury editorial feel you described" — this helps users learn and trust the output | LOW | Already deferred as a differentiator in the original FEATURES.md; typography reasoning makes it more valuable |
| Preset themes updated with real Google Fonts | Presets currently use generic font stacks. Updating them with named, aesthetically-matched Google Fonts makes the fallback/offline experience match the LLM quality | LOW | Requires updating preset data objects — no new features, just data work |
| Chain-of-thought font reasoning in LLM call | Asking the LLM to reason step-by-step ("First I identify the aesthetic family, then I select a heading font that fits, then I select a complementary body font") before committing to structured output improves pair quality | LOW | A scratchpad field in the LLM prompt before the structured JSON output; or a `<thinking>` preamble if using extended thinking |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Open-ended free text font name (no validation) | "Let the LLM pick anything" seems maximally flexible | LLMs hallucinate non-existent font names regularly (e.g. "Garamond Pro Variable" does not exist on Google Fonts). A hallucinated name silently falls back to browser default, which looks like a bug | Provide a curated allowlist of ~40-60 real Google Fonts names in the system prompt; validate against this list at runtime and fall back to a sensible default per aesthetic if validation fails |
| Weight 100 or 200 for body text | "Thin is elegant" — true for headings/display | At body sizes (14-16px), weights below 300 fail legibility for most users; WCAG guidance explicitly warns against ultra-thin body fonts | Allow 100-200 only for `headingFontWeight` when the heading size is >= 32px; enforce minimum 300 for `bodyFontWeight` |
| Three or more font families | "More variety = more expressive" | Three typefaces almost always fight each other; the visual system becomes incoherent. Even professional designers rarely go above two in a UI | Two families maximum: one for headings, one for body. Monospace is acceptable as a third only for code blocks, and is out of scope for v1.1 |
| Custom font upload / self-hosted fonts | "I want to use my brand font" | Out of project scope (personal tool, Google Fonts constraint). Also creates font file hosting and licensing complexity | Document that the tool is Google Fonts only; the CSS variable export lets users swap font names post-export |
| Per-component font overrides | "The button font should be different from body" | Adds a new layer of token schema complexity for marginal visual benefit; the heading/body split already covers 95% of the hierarchy | Global heading + body split is sufficient for v1.1 |

---

## Font Taxonomy for LLM System Prompt

This is the core reference the LLM should use when selecting fonts. Include this table verbatim (or a condensed version) in the system prompt.

**Verification note:** All fonts below were verified as real Google Fonts names via fonts.google.com search results. Confidence HIGH for the well-known entries (Playfair Display, Inter, etc.); MEDIUM for newer additions (Instrument Serif, Fraunces) which appeared in 2024-2025 Google Fonts releases.

### Aesthetic Category → Font Mapping

| Aesthetic / Mood | Heading Font | Body Font | Heading Type | Rationale |
|-----------------|--------------|-----------|--------------|-----------|
| Luxury / Fashion / High-end editorial | Cormorant Garamond | DM Sans | Serif (high-contrast) | Cormorant's extreme thick-thin contrast reads as fashion/editorial; DM Sans is neutral enough to not compete |
| Romantic / Soft editorial | Playfair Display | Lora | Serif | Playfair's dramatic italic and swash forms feel romantic; Lora's calligraphic warmth works well as body |
| Classic editorial / Magazine | Playfair Display | Inter | Serif | Playfair heading with neutral Inter body is the "quintessential editorial pairing" — well-established pattern |
| Literary / Academic / Book-like | EB Garamond | Merriweather | Serif | EB Garamond is the canonical Google Fonts old-style serif; Merriweather is screen-optimized for long reading |
| Modern / Geometric minimalist | DM Sans | Inter | Sans-serif | Both humanist geometric; DM Sans has slightly more personality in headings; Inter excels for body readability |
| Corporate / Professional / SaaS | Inter | Inter | Sans-serif | Inter was designed for interfaces; using it for both with weight contrast (700 heading / 400 body) is the industry default |
| Friendly / Approachable / Consumer app | Poppins | Open Sans | Sans-serif | Poppins's rounded geometry reads as friendly; Open Sans is the gold standard for accessible body text |
| Bauhaus / Geometric / Constructivist | Bebas Neue | Work Sans | Sans-serif (condensed) | Bebas Neue is purely uppercase condensed, very Bauhaus; Work Sans handles mixed-case body |
| Brutalist / Raw / High-impact | Space Grotesk | Space Grotesk | Sans-serif (grotesque) | Space Grotesk's quirky grotesque details read as intentionally raw; consistent family for brutalist coherence |
| Neobrutalist / Bold / Playful | Syne | Outfit | Sans-serif | Syne is a contemporary grotesque with character; Outfit is clean and readable for body |
| Technical / Monospace-adjacent / Dev | Space Grotesk | Fira Sans | Sans-serif (technical) | Space Grotesk's technical personality; Fira Sans was designed by Mozilla for tech contexts |
| Scandi / Nordic / Refined minimalist | Outfit | Manrope | Sans-serif | Outfit's clean geometry reads as Scandinavian; Manrope's subtle geometric personality complements it |
| Dark / Gothic / Atmospheric | Fraunces | Merriweather | Serif (ornate variable) | Fraunces has optical-size variable axis and deliberately quirky "wonky" features that read as atmospheric; Merriweather is legible at body |
| Art Deco / 1920s / Glamour | Marcellus | DM Sans | Serif (inscribed) | Marcellus's chiseled inscribed letterforms are directly Art Deco; DM Sans provides contrast |
| Organic / Handcrafted / Artisan | Lora | Lora | Serif (calligraphic) | Lora's brushstroke origins give it an organic, handmade quality throughout |
| Retro / Vintage / Warm nostalgia | Playfair Display | Libre Baskerville | Serif | Playfair with a vintage Baskerville revival body pairs warm nostalgia with legibility |
| Airy / Ethereal / Spa / Wellness | Cormorant Garamond | Lora | Serif (delicate) | Cormorant at light weight (300) is among the most delicate readable serifs available on Google Fonts |
| Bold / Athletic / High-energy | Big Shoulders Display | Work Sans | Sans-serif (condensed bold) | Big Shoulders Display is an extremely condensed high-impact sans; Work Sans handles body |
| Futuristic / Sci-fi / Tech | Space Grotesk | Inter | Sans-serif (geometric) | Space Grotesk's technical quirkiness reads as futuristic; Inter for accessible body |

### Weight-to-Aesthetic Mapping

This mapping guides `headingFontWeight` and `bodyFontWeight` selection.

| Aesthetic Feel | Heading Weight | Body Weight | Rationale |
|---------------|----------------|-------------|-----------|
| Airy / Ethereal / Delicate | 300 | 300 | Ultra-light weights only work at large heading sizes; 300 is the minimum for body legibility |
| Elegant / Refined / Editorial | 400-500 | 400 | Regular weight headings at large sizes read as sophisticated, not timid |
| Neutral / Corporate / Clean | 600-700 | 400 | Semibold/bold headings create hierarchy without aggression |
| Confident / Modern / Brand | 700 | 400 | Bold heading, regular body — the standard web pairing |
| Bold / Energetic / Athletic | 700-800 | 500 | Extra bold heading with medium body maintains impact at all sizes |
| Brutalist / Raw / Maximum impact | 800-900 | 400 | Black weight headings are defining brutalist signals |

---

## LLM Prompt Strategy

### Core Approach: Taxonomy + Chain-of-Thought Before Structured Output

The most reliable pattern is to give the LLM:
1. A curated taxonomy of aesthetics → font pairings (the table above, condensed)
2. A reasoning step before the JSON output
3. Strict schema constraints so the structured output is validated

**Do not** ask the LLM to pick any font from all of Google Fonts. That is 1,500+ fonts, and the LLM will hallucinate names, pick obscure fonts that may have been removed, or produce incoherent pairings.

**Do** constrain the LLM to a curated allowlist of ~30-40 fonts that cover the aesthetic range. This dramatically reduces hallucination.

### System Prompt Pattern

Include this section in the typography part of the system prompt:

```
TYPOGRAPHY REASONING

Before choosing fonts, identify the aesthetic family from the user's prompt and image:
- Classic/Heritage/Literary → prefer high-contrast serifs (Cormorant Garamond, Playfair Display, EB Garamond)
- Editorial/Fashion/Luxury → prefer display serifs with italic option (Playfair Display, Cormorant Garamond, Lora)
- Modern/Minimal/Clean → prefer humanist sans-serifs (Inter, DM Sans, Outfit)
- Bauhaus/Geometric/Constructivist → prefer geometric or condensed sans-serifs (Bebas Neue, Space Grotesk, Syne)
- Brutalist/Raw/Bold → prefer grotesque sans at black weight (Space Grotesk, Work Sans, Fira Sans)
- Organic/Warm/Artisan → prefer calligraphic or humanist serifs (Lora, Merriweather, Libre Baskerville)
- Technical/Dev → prefer geometric sans with technical personality (Space Grotesk, Fira Sans)

ALLOWED FONT NAMES (use exactly these strings):
Heading options: Cormorant Garamond, Playfair Display, EB Garamond, Merriweather, Lora, Libre Baskerville, Marcellus, Fraunces, Instrument Serif, DM Sans, Inter, Poppins, Work Sans, Outfit, Space Grotesk, Syne, Fira Sans, Bebas Neue, Big Shoulders Display, Montserrat, Raleway
Body options: Inter, DM Sans, Open Sans, Poppins, Work Sans, Outfit, Manrope, Fira Sans, Lora, Merriweather, Libre Baskerville, Source Sans 3

PAIRING RULES:
- If heading is serif, prefer sans-serif body (creates contrast, improves screen readability)
- If heading is sans-serif, body can be same family at lower weight OR complementary humanist sans
- Avoid pairing two display/decorative fonts — one should always be neutral
- For italic headings: only use Playfair Display, Cormorant Garamond, Lora, or Fraunces (these have expressive italic designs)

WEIGHT RULES:
- Heading weight: 300 (delicate) → 400 (elegant) → 600 (confident) → 700 (bold) → 800 (impact) → 900 (brutalist)
- Body weight: minimum 300. Prefer 400 (regular). Use 500 (medium) only for UI labels.
- Body weight 100 or 200 is NEVER acceptable.
```

### Schema Changes Required

The existing `typographySchema` needs these new fields:

```typescript
// Current schema has only fontFamilySans, fontFamilyMono — no Google Fonts names
// New fields needed:
headingFontFamily:  z.string(),  // must be in allowlist
bodyFontFamily:     z.string(),  // must be in allowlist
headingFontWeight:  z.number().int().min(300).max(900),
bodyFontWeight:     z.number().int().min(300).max(500),
headingFontStyle:   z.enum(["normal", "italic"]),
```

The `fontFamilySans` field can remain as the CSS variable fallback stack (e.g., `"Playfair Display", Georgia, serif`), but the Google Fonts name fields drive loading and CSS variable injection.

### Validation and Fallback Logic

At runtime (when injecting CSS variables):
1. Check if `headingFontFamily` is in the known allowlist
2. If yes: construct Google Fonts URL and inject `<link>` tag
3. If no (hallucinated name): log warning, fall back to aesthetic-appropriate default based on `fontType`
4. Apply loaded font families to CSS variables `--font-heading` and `--font-body`

---

## Font Pairing Rules (Heading/Body)

### Rule 1: Contrast Over Harmony
The heading and body should be visually distinct. A subtle difference creates visual noise; a clear contrast creates clear hierarchy. The classic serif-heading / sans-serif-body split achieves this reliably.

### Rule 2: Shared Personality
Even with contrast, the fonts should share a mood. Cormorant Garamond (high-contrast luxury serif) pairs with DM Sans (clean, neutral), not with Bebas Neue (condensed brutalist sans). The moods are compatible.

### Rule 3: One Expressive, One Neutral
Never pair two expressive/display fonts in a UI context. Headings can be expressive; body must be neutral and optimized for readability. Playfair Display is expressive; Inter is neutral.

### Rule 4: Weight Ratio
A heading-to-body weight ratio of approximately 2:1 creates natural hierarchy. 700 heading / 400 body is the canonical ratio. Avoid 400 heading / 400 body (no differentiation) or 900 heading / 300 body (too extreme for UI).

### Rule 5: Italic Headings Are a Deliberate Signal
Italic as the default heading style (not emphasis) communicates editorial, fashion, luxury, or romantic aesthetics. It is wrong for corporate, technical, or brutalist contexts. Only apply it when the aesthetic explicitly calls for it.

---

## Accessibility and Legibility Constraints

These are hard constraints, not options:

- **Body font weight minimum: 300.** WCAG does not specify a weight number, but W3C guidance and Penn State accessibility guides explicitly warn against ultra-thin (100-200) fonts for body text due to low perceived contrast.
- **Body font size minimum: 14px (0.875rem).** Already in schema as `fontSizeSm`; LLM should not generate values below this.
- **Display/heading-only fonts at body size: never.** Bebas Neue, Big Shoulders Display, Marcellus are heading-only. They must never be used as `bodyFontFamily`.
- **WCAG 1.4.3 contrast unaffected.** The font loading pipeline must not touch color tokens. A lightweight font at insufficient contrast fails accessibility even if weight is technically acceptable.
- **Google Fonts CSS API v2 format** (`?family=Name:wght@400;700`) is the correct loading mechanism. The `css` (v1) API is deprecated and should not be used.

---

## Feature Dependencies

```
LLM taxonomy prompt (allowlist)
    └──enables──> Valid headingFontFamily and bodyFontFamily fields

headingFontFamily + bodyFontFamily
    └──requires──> Google Fonts dynamic loading (CSS API v2 <link> injection)
                       └──requires──> Injector update (src/lib/injector.ts)

headingFontWeight + bodyFontWeight
    └──requires──> Weight-aware Google Fonts URL (wght@ parameter)

headingFontStyle: "italic"
    └──requires──> Google Fonts italic variant loaded (ital,wght@1,400)

typographySchema extension (new fields)
    └──requires──> LLM system prompt update (aligned field names + allowlist)
    └──requires──> CSS variable mapping update
    └──requires──> Preset theme data update (offline fallback uses real font names)
```

### Dependency Notes

- **Google Fonts loading requires weight awareness:** Requesting `?family=Inter` loads only weight 400. If the LLM selects weight 700, the URL must be `?family=Inter:wght@400;700`. The injector must construct this URL dynamically from the token values.
- **Italic loading requires explicit axis:** For Playfair Display italic at 400, the URL must be `?family=Playfair+Display:ital,wght@1,400`. Italic is a separate axis, not automatic.
- **Schema extension is a prerequisite for everything else:** All downstream work (loading, injection, presets) depends on the schema having the new fields.

---

## MVP Definition

### Launch With (v1.1)

These are the minimum features to call the milestone complete:

- [ ] Schema extended with `headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, `headingFontStyle` — required for all downstream work
- [ ] LLM system prompt updated with curated allowlist and aesthetic taxonomy table — enables reliable font selection
- [ ] Google Fonts CSS API v2 dynamic loading in injector — makes font names actually render
- [ ] CSS variables `--font-heading` and `--font-body` injected with loaded font families — applies fonts to preview canvases
- [ ] Body font weight minimum 300 enforced in schema validation — accessibility guardrail
- [ ] Preset themes updated with real Google Fonts names — offline fallback stays credible

### Add After Validation (v1.x)

- [ ] Runtime allowlist validation with graceful fallback — add when hallucinated font names are observed in practice
- [ ] "Explain font choice" in theme narrative — add when the theme explanation feature is built
- [ ] Chain-of-thought reasoning step before structured output — evaluate if output quality needs improvement after initial rollout

### Future Consideration (v2+)

- [ ] Typeface preview thumbnails in the theme browser — requires font rendering infrastructure beyond CSS injection
- [ ] User-editable font override (pick from allowlist manually) — adds a font picker UI; meaningful but out of scope for v1.1
- [ ] Font pairing comparison view — see original vs LLM-chosen fonts side by side

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Schema extension (new fields) | HIGH | LOW | P1 |
| LLM prompt taxonomy + allowlist | HIGH | LOW | P1 |
| Google Fonts dynamic loading | HIGH | MEDIUM | P1 |
| CSS variable injection for fonts | HIGH | LOW | P1 |
| Body weight minimum constraint (Zod) | MEDIUM | LOW | P1 |
| Preset theme font data update | MEDIUM | LOW | P1 |
| Italic heading support | MEDIUM | LOW | P2 |
| Runtime allowlist validation + fallback | MEDIUM | LOW | P2 |
| Chain-of-thought reasoning step | LOW | LOW | P2 |
| Font choice narrative explanation | LOW | LOW | P3 |
| User font override picker | MEDIUM | HIGH | P3 |

**Priority key:**
- P1: Required to call v1.1 complete
- P2: Quality improvement, add in same milestone if effort allows
- P3: Future milestone

---

## Competitor Feature Analysis

| Feature | Realtime Colors | Coolors | Our Approach |
|---------|----------------|---------|--------------|
| Font selection | Manual slider/picker from preset options | No font support — color-only | LLM selects from curated 30-font allowlist based on aesthetic reasoning |
| Font pairing | Shows heading+body on mock page | None | Heading/body split with contrast rules, serif+sans pattern |
| Font loading | Static — loads all its preset fonts upfront | N/A | Dynamic — loads only the LLM-selected fonts on demand |
| Aesthetic reasoning | None — user picks manually | None | Explicit aesthetic taxonomy in system prompt; LLM reasons from cues |
| Weight selection | Manual | N/A | LLM infers weight from aesthetic keywords; min-weight accessibility constraint |
| Italic heading | None | None | LLM can select italic for editorial/romantic/fashion aesthetics |

---

## Sources

- Google Fonts specimen pages (via search results): Playfair Display, Cormorant Garamond, Inter, Space Grotesk, Bebas Neue, Fraunces, Syne, Instrument Serif, Outfit — all confirmed available on fonts.google.com (HIGH confidence)
- Google Fonts CSS API v2 documentation: https://developers.google.com/fonts/docs/css2 (HIGH confidence — official docs)
- WCAG 2.0 contrast guidance: https://www.w3.org/TR/UNDERSTANDING-WCAG20/visual-audio-contrast-contrast.html (HIGH confidence)
- Penn State accessibility / thin font warning: https://accessibility.psu.edu/2021/10/beware-light-weight-fonts/ (MEDIUM confidence)
- Typewolf Google Fonts curated collection 2026: https://www.typewolf.com/google-fonts (MEDIUM confidence — editorial curation, not official)
- LLM font identification research (Max Halford): https://maxhalford.github.io/blog/llm-font-identification/ (MEDIUM confidence — finding that LLMs are poor at identifying fonts from images, informing why a curated allowlist is preferable to open-ended selection)
- brand.yml LLM typography prompting guide: https://posit-dev.github.io/brand-yml/articles/llm-brand-yml-prompt/ (MEDIUM confidence)
- Adobe Design font pairing principles: https://adobe.design/stories/leading-design/three-secrets-to-font-pairing (MEDIUM confidence)
- Figma font pairings resource library: https://www.figma.com/resource-library/font-pairings/ (MEDIUM confidence)
- Leadpages best Google fonts pairings 2025: https://www.leadpages.com/blog/best-google-fonts (MEDIUM confidence)
- Cabinet Grotesk confirmed NOT on Google Fonts — available via Fontshare only (verified via search, MEDIUM confidence)

**Confidence note:** The font taxonomy aesthetic-to-font mappings are MEDIUM confidence. They are based on widely-cited design community sources and pattern-match against known font usage, but "canonical aesthetic" is inherently subjective. The most-established pairings (Playfair Display + Inter, Cormorant + DM Sans) have HIGH confidence as industry patterns; newer or more niche mappings (Fraunces for gothic/atmospheric) are MEDIUM confidence and should be validated against real output.

---

*Feature research for: Typography Intelligence in Moodboard Studio (v1.1 milestone)*
*Researched: 2026-03-27*

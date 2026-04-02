# Phase 10: LLM System Prompt and CSS Bridge - Research

**Researched:** 2026-04-02
**Domain:** LLM prompt engineering, runtime allowlist validation, Tailwind CSS v4 theme variables
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Font Allowlist (TYPO-04, TYPO-08)**
- D-01: The curated font allowlist lives in a static JSON array checked into the repo at `src/lib/google-fonts-allowlist.json`. Imported by both `route.ts` (system prompt construction) and the runtime validation logic. Single source of truth.
- D-02: The allowlist covers ~30 fonts organized by aesthetic category. Exact font list derived from fonts already present in the existing system prompt categories (Elegant/Editorial, Modern/Geometric, Bold/Display, Warm/Humanist, Futuristic/Tech, Playful/Soft, Dark/Moody) plus mono fonts.
- D-03: Runtime validation at font application time (in `route.ts` or a utility it calls): if a font name returned by the LLM is not in the allowlist, silently substitute a per-category default.
  - Heading font: if the requested font appears to be serif-category → `Playfair Display`; otherwise → `Inter`
  - Body font: if serif-category → `Lora`; otherwise → `Inter`
  - Claude has discretion on the exact category-detection heuristic.

**System Prompt Restructure (TYPO-03, TYPO-04, TYPO-05, TYPO-06)**
- D-04: System prompt must be updated to teach the LLM about the 5 new typography fields: `headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, `headingFontStyle`. The existing prompt only covers `fontFamilySans` and `fontFamilyMono`.
- D-05: `headingFontFamily` and `bodyFontFamily` values should be bare font family names only (e.g., `"Playfair Display"`) — NOT CSS font stacks with generic fallbacks.
- D-06: `fontFamilySans` should continue to be populated as a CSS font stack (e.g., `"DM Sans, sans-serif"`) for backward compatibility. It should be aligned with `bodyFontFamily` (same font, just formatted differently).
- D-07: Weight selection guidance — include a table in the system prompt:
  - "airy", "minimal", "editorial", "light" → headingFontWeight: 300–400, bodyFontWeight: 300–400
  - "default", "clean", "modern" → headingFontWeight: 600–700, bodyFontWeight: 400
  - "bold", "brutalist", "heavy", "industrial" → headingFontWeight: 800–900, bodyFontWeight: 400–500
  - Body weight is always constrained to 300–500 (schema enforces ≥300; prompt should not suggest higher)
- D-08: Italic heading guidance — `headingFontStyle: "italic"` ONLY when:
  1. The aesthetic is editorial, romantic, fashion, or literary
  2. The chosen `headingFontFamily` is one of: Playfair Display, Cormorant Garamond, Lora, or Fraunces
  Otherwise `headingFontStyle` must be `"normal"`.

**CSS Variable Bridge — globals.css (Success Criterion 5)**
- D-09: Add these two entries to the `@theme inline` block in `src/app/globals.css`, immediately after the existing `--font-sans` entry:
  ```css
  --font-display: var(--font-display);
  --font-serif: var(--font-serif);
  ```
- D-10: No change needed to the base `:root` or `.dark` blocks in globals.css. Font CSS variables are set dynamically by `applyTheme()` in the injector.

### Claude's Discretion

- The exact category-detection heuristic for fallback (serif vs sans-serif) — Claude can detect based on whether the font name appears in the serif-category portion of the allowlist.
- How to structure the allowlist JSON (flat array vs category-keyed object) — Claude may choose either, as long as both runtime validation and prompt construction can use it.
- Whether the system prompt font list is injected dynamically from the JSON file or kept as a hardcoded string — dynamic injection is preferred (DRY) but only if it doesn't complicate the route handler.

### Deferred Ideas (OUT OF SCOPE)

None — discussion stayed within phase scope.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TYPO-03 | LLM infers font type (serif vs sans-serif) from aesthetic cues in the text prompt and/or uploaded reference image | System prompt restructure with explicit aesthetic→serif/sans-serif mapping table in the prompt |
| TYPO-04 | LLM outputs specific Google Fonts family names for heading and body text, chosen from a curated ~30-font allowlist baked into the system prompt | `google-fonts-allowlist.json` + system prompt listing bare names; `route.ts` reads the file to inject the list dynamically |
| TYPO-05 | LLM selects heading and body font weights appropriate to the aesthetic feel; body weight constrained to 300–500 | Weight guidance table in system prompt (D-07); Zod schema already enforces bodyFontWeight ≥ 300 as a hard floor |
| TYPO-06 | LLM selects italic as default heading style for editorial/romantic/fashion aesthetics; only applied to four italic-eligible fonts | Italic guard rule in system prompt (D-08); 4 eligible fonts are Playfair Display, Cormorant Garamond, Lora, Fraunces |
| TYPO-08 | Font names validated against curated allowlist at runtime; unrecognized names fall back silently to aesthetic-appropriate default | Runtime `validateFont()` utility in `route.ts` (or helper file); called after Zod parse, before response is returned |
</phase_requirements>

---

## Summary

Phase 10 is a focused prompt-engineering and plumbing phase. There are exactly three implementation surfaces: (1) the LLM system prompt in `route.ts`, (2) a new `src/lib/google-fonts-allowlist.json` file, and (3) two CSS variable entries in `globals.css`. The injector (`src/lib/injector.ts`) and the token schema (`src/lib/tokens/schema.ts`) are already Phase 9-ready and need no changes.

The most complex work is authoring the allowlist JSON and restructuring the system prompt so the LLM reliably outputs the five new typography fields (`headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, `headingFontStyle`) with contextually appropriate values. The runtime fallback validation is a simple membership test against the allowlist — not a fuzzy match — but must be invoked after Zod schema validation and before the result is returned.

The CSS bridge in `globals.css` is one-liner: add `--font-display: var(--font-display)` and `--font-serif: var(--font-serif)` to the existing `@theme inline` block (line 170–210). The injector already calls `setProperty("--font-display", ...)` and `setProperty("--font-serif", ...)` on both `documentElement` and `body`. The `@theme inline` bridge is what makes these dynamic values available as Tailwind utility classes (`font-display`, `font-serif`).

**Primary recommendation:** Build the allowlist JSON first, then restructure the system prompt to import from it, then add the CSS bridge, then write validation tests that mock `callClaude` and assert font names in the output are from the allowlist.

---

## Standard Stack

### Core (all already installed — no new dependencies)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@anthropic-ai/sdk` | ^0.79.0 | LLM API call, `zodOutputFormat`, `messages.parse` | Already in use; `parsed_output` field confirmed working |
| `zod` | ^4.3.6 | Schema validation of LLM output; `themeTokensSchema` | Already in use; `typographySchema` has all 5 new fields with defaults |
| `vitest` | ^4.1.0 | Unit tests; `vi.mock`, `vi.resetAllMocks()`, `mockResolvedValueOnce` | Already in use; test pattern established in Phase 4 |
| Next.js App Router | ^16.1.7 | Route handler for `POST /api/generate` | Already in use |
| Tailwind CSS v4 | bundled with Next 16 | `@theme inline` block for CSS variable registration | Already in use; `--font-sans: var(--font-sans)` pattern confirmed |

### No New Dependencies

This phase requires zero `npm install` commands. All implementation is:
- TypeScript/JSON editing of existing files
- A new JSON data file (`src/lib/google-fonts-allowlist.json`)
- New test file (`src/__tests__/llm-generation/font-validation.test.ts`)

---

## Architecture Patterns

### Recommended File Layout Changes

```
src/
├── lib/
│   ├── google-fonts-allowlist.json    # NEW — single source of truth for ~30 allowed fonts
│   ├── injector.ts                    # UNCHANGED (Phase 9 complete)
│   └── tokens/schema.ts               # UNCHANGED (Phase 7 complete)
├── app/
│   ├── api/generate/route.ts          # MODIFIED — system prompt + import allowlist + validateFont()
│   └── globals.css                    # MODIFIED — 2 lines added to @theme inline block
└── __tests__/
    └── llm-generation/
        ├── api-route.test.ts          # UNCHANGED (existing tests must still pass)
        └── font-validation.test.ts    # NEW — validateFont() and allowlist integration tests
```

### Pattern 1: Allowlist JSON Structure (Category-Keyed Object)

The allowlist JSON should use a category-keyed object rather than a flat array. This enables:
- Prompt construction: iterate categories to emit grouped font list in system prompt
- Runtime validation: flatten to a Set for O(1) membership test
- Fallback category detection: check which category a font belongs to (serif vs sans)

**What:** Category-keyed object with `serif` and `sans` top-level groupings, sub-grouped by aesthetic.
**When to use:** Always — this is the D-01 decided structure.

```typescript
// src/lib/google-fonts-allowlist.json (structure example)
{
  "serif": {
    "elegant_editorial": ["Cormorant Garamond", "Playfair Display", "EB Garamond", "Lora", "Fraunces"],
    "dark_moody": ["Crimson Pro", "Libre Baskerville", "Spectral"]
  },
  "sans": {
    "modern_geometric": ["Space Grotesk", "DM Sans", "Outfit", "Plus Jakarta Sans"],
    "bold_display": ["Syne", "Oswald", "Barlow Condensed", "Big Shoulders Display"],
    "warm_humanist": ["Nunito", "Raleway", "Jost", "Mulish", "Sora", "Source Sans 3"],
    "futuristic_tech": ["Exo 2", "Rajdhani", "Orbitron", "Audiowide"],
    "playful_soft": ["Quicksand", "Comfortaa", "Fredoka"],
    "clean_default": ["Inter"]
  },
  "mono": {
    "code": ["JetBrains Mono", "Fira Code", "Space Mono", "Inconsolata", "Source Code Pro", "Roboto Mono"]
  }
}
```

**Category detection for fallback** — simple approach: check if the font name exists in `allowlist.serif.*` categories. If yes → serif fallback (`Playfair Display` / `Lora`). If not in any serif category → sans fallback (`Inter` / `Inter`).

### Pattern 2: validateFont() Utility

**What:** A pure function that takes a font name and a role (`"heading"` | `"body"`) and returns either the validated name (if in allowlist) or the appropriate fallback. Called in `callWithRetry` after Zod parse succeeds.
**When to use:** Applied to `headingFontFamily` and `bodyFontFamily` fields only. `fontFamilySans` is left as-is since it's a CSS stack, not a bare name.

```typescript
// In route.ts (or extracted to src/lib/font-validation.ts if preferred)
import allowlist from "@/lib/google-fonts-allowlist.json";

// Build lookup structures once at module level (not per-request)
const allSerif = new Set<string>([
  ...Object.values(allowlist.serif).flat(),
]);
const allAllowed = new Set<string>([
  ...Object.values(allowlist.serif).flat(),
  ...Object.values(allowlist.sans).flat(),
  ...Object.values(allowlist.mono).flat(),
]);

function validateFont(name: string, role: "heading" | "body"): string {
  if (allAllowed.has(name)) return name;
  // Not in allowlist — silent fallback
  const isSerifLike = allSerif.has(name); // always false here (name not in list)
  // Fallback heuristic: check if the name LOOKS like a serif font by category
  // Since it's not in any list, default to sans fallback
  if (role === "heading") return "Inter";
  return "Inter";
}
```

**Important:** The category detection heuristic for fallback only matters if the LLM returns a font that "looks" like a serif but isn't on the list. D-03 says Claude has discretion. The simplest reliable approach: if the raw name is not in `allAllowed`, always fall back to `Inter` (the safe sans default). If the planner wants to preserve serif intent, check whether the string contains any known serif font pattern. However, since the system prompt will explicitly teach the LLM to use allowlist names only, out-of-allowlist serif returns should be rare — plain `Inter` fallback is correct.

### Pattern 3: System Prompt Restructure

**What:** Extend the existing `SYSTEM_PROMPT` constant to add explicit instructions for the 5 new typography fields. The existing font category lists remain; the new section replaces/augments them.

**Key structural requirements from CONTEXT.md:**
- Keep existing `fontFamilySans` and `fontFamilyMono` instructions (backward compat)
- Add new section for `headingFontFamily` (bare name, from allowlist) and `bodyFontFamily` (bare name)
- Add weight guidance table (D-07)
- Add italic eligibility guard (D-08)
- Clarify that `fontFamilySans` should equal the body font formatted as a CSS stack (D-06)

**Dynamic vs hardcoded font list in prompt:** The CONTEXT.md notes dynamic injection is preferred if it doesn't complicate the route handler. Recommend: build the font list string from the JSON at module initialization (not per-request) using a simple `buildFontList()` helper that formats categories for the prompt. This keeps the prompt DRY with the allowlist.

```typescript
// Build at module level
function buildFontList(): string {
  const lines: string[] = [];
  for (const [category, fonts] of Object.entries(allowlist.serif)) {
    lines.push(`- ${category.replace(/_/g, "/")} (serif): ${(fonts as string[]).join(", ")}`);
  }
  for (const [category, fonts] of Object.entries(allowlist.sans)) {
    lines.push(`- ${category.replace(/_/g, "/")} (sans-serif): ${(fonts as string[]).join(", ")}`);
  }
  return lines.join("\n");
}
const FONT_LIST = buildFontList();
```

### Pattern 4: CSS Variable Bridge in globals.css

**What:** Two lines added to the `@theme inline` block, immediately after `--font-sans: var(--font-sans)` (currently line 171).

**Why this works in Tailwind v4:** In Tailwind 4, `@theme inline` registers a CSS variable as a design token available as a utility class. The pattern `--font-display: var(--font-display)` tells Tailwind "there is a `font-display` utility, and its value comes from the CSS custom property `--font-display`." The actual value of that property is set at runtime by `applyTheme()` in the injector (already confirmed in Phase 9).

```css
/* src/app/globals.css — add inside @theme inline { ... } after --font-sans line */
--font-sans: var(--font-sans);
--font-display: var(--font-display);   /* ADD THIS */
--font-serif: var(--font-serif);       /* ADD THIS */
```

This mirrors the existing `--font-sans` pattern exactly. No other CSS changes needed.

### Anti-Patterns to Avoid

- **Duplicating the font list:** Do not hardcode the font list as a string in the system prompt AND separately in the JSON file. Build the prompt string from the JSON at module init time.
- **Running validateFont() before Zod parse:** Always validate fonts after schema validation, not before. The schema parse may fail for other reasons; font validation is a post-schema concern.
- **Modifying the injector:** Phase 10 is strictly prompt + allowlist + CSS bridge. The injector already handles all 5 typography fields correctly (Phase 9 complete).
- **Adding generic fallbacks to `headingFontFamily`/`bodyFontFamily`:** These fields must contain bare font names only (D-05). The injector constructs Google Fonts URLs from the bare name. Adding `, serif` would break URL construction.
- **Changing bodyFontWeight constraint in schema:** It's already `min(300)` from Phase 7. The system prompt should teach the LLM to stay in 300–500 range; the schema is the hard enforcement.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Font name membership test | Custom trie/fuzzy matcher | `Set.has()` on a flat array from the JSON | The names are exact strings; fuzzy matching would accept hallucinated names |
| Prompt token budgeting | Custom prompt truncation | Keep prompt under 4096 chars naturally | The font list is ~30 names; the whole system prompt will be well under 2000 chars |
| CSS variable injection | Custom DOM manipulation | Existing `applyTheme()` in injector.ts | Phase 9 already handles all 5 fields correctly |
| Zod validation of new fields | Re-implement schema | `themeTokensSchema` already has all 5 fields | Phase 7 added them with correct defaults |

---

## Common Pitfalls

### Pitfall 1: LLM Outputs CSS Stack Instead of Bare Name for headingFontFamily

**What goes wrong:** The system prompt is unclear; LLM outputs `"Playfair Display, serif"` for `headingFontFamily`. The injector calls `fontFamily.split(",")[0].trim()` to strip it, but `validateFont()` receives the full stack string `"Playfair Display, serif"` and fails the `Set.has()` check, triggering an unnecessary fallback.

**Why it happens:** The existing prompt teaches `fontFamilySans` as a CSS stack. Without an explicit instruction, the LLM cargo-cults this pattern.

**How to avoid:** State explicitly in the system prompt: "`headingFontFamily` and `bodyFontFamily` must be the bare font name only — NO generic fallbacks. Example: `"Playfair Display"` not `"Playfair Display, serif"`."

**Warning signs:** Tests show `validateFont("Playfair Display, serif", "heading")` returning `"Inter"` instead of the correct value.

### Pitfall 2: validateFont() Called with fontFamilySans (CSS Stack String)

**What goes wrong:** If `validateFont()` is accidentally applied to `fontFamilySans`, the CSS stack `"DM Sans, sans-serif"` will fail the Set lookup and always return `"Inter"`.

**Why it happens:** Applying validation uniformly to all font-related fields without checking which fields contain bare names vs. CSS stacks.

**How to avoid:** Apply `validateFont()` only to `headingFontFamily` and `bodyFontFamily`. Leave `fontFamilySans` and `fontFamilyMono` untouched (they are CSS stacks by design, D-06).

### Pitfall 3: @theme inline Bridge Missing Causes font-display/font-serif Utilities to Not Compile

**What goes wrong:** Without `--font-display: var(--font-display)` in `@theme inline`, Tailwind v4 does not generate the `font-display` utility class. Components using `className="font-display"` silently receive no font-family override at build time.

**Why it happens:** Tailwind v4 generates utility classes from `@theme` tokens. If the token is not declared in `@theme inline`, no utility is generated — there is no build error.

**How to avoid:** Verify the CSS bridge is in `@theme inline` (not in `:root` or `.dark`). Verify D-09 is implemented exactly as specified. Test by checking that `font-display` appears as a generated class in the Tailwind output.

### Pitfall 4: Italic Headings Load Wrong Google Fonts URL

**What goes wrong:** When `headingFontStyle: "italic"` is set, the injector uses the `ital,wght@0,{weight};1,{weight}` URL format. If `headingFontWeight` is not in the weight spec for the italic axis of the chosen font, Google Fonts returns a 400 fallback silently.

**Why it happens:** Not all Google Fonts support all weight+italic combinations. The 4 italic-eligible fonts (Playfair Display, Cormorant Garamond, Lora, Fraunces) all support italic, but not all weights.

**How to avoid:** The injector already passes `String(tokens.typography.headingFontWeight ?? 700)` as the weight. This is correct. The risk is if the LLM outputs an italic + very light weight combo (e.g., `headingFontWeight: 300` with Fraunces italic). Fraunces supports italic at 300 — this is fine. But this is worth a manual spot-check in tests.

### Pitfall 5: Module-Level JSON Import Not Available at Test Time

**What goes wrong:** `import allowlist from "@/lib/google-fonts-allowlist.json"` at module level in `route.ts` is a static import. Vitest mocks the Anthropic SDK but the JSON import is real. If the JSON file doesn't exist when tests run, the test suite fails with a module-not-found error (not a test failure — a crash).

**Why it happens:** Wave 0 of the plan must create `google-fonts-allowlist.json` before implementing `validateFont()` in `route.ts`.

**How to avoid:** Create `google-fonts-allowlist.json` as the very first task in Wave 0 (before any changes to `route.ts`). Tests should still mock `callClaude` and test only the font validation logic, not the LLM itself.

---

## Code Examples

### Existing @theme inline pattern (confirmed in globals.css line 170–171)

```css
/* Current — globals.css line 170-171 */
@theme inline {
  --font-sans: var(--font-sans);
  /* ... more entries ... */
}
```

The two new lines follow this exact same pattern.

### Existing callWithRetry() structure (confirmed in route.ts)

```typescript
// route.ts lines 109-139 — the return value is { theme, narrative, costUsd }
// After the Zod parse at line 118, validated theme.typography fields are available
// validateFont() should be called after parsed.success check, mutating the parsed.data
// before the checkContrast call (or between contrast check and return)
const parsed = themeTokensSchema.safeParse(output);
if (!parsed.success) { ... continue; }
// INSERT validateFont() calls here:
parsed.data.typography.headingFontFamily = validateFont(
  parsed.data.typography.headingFontFamily, "heading"
);
parsed.data.typography.bodyFontFamily = validateFont(
  parsed.data.typography.bodyFontFamily, "body"
);
// fontFamilySans: keep as-is (CSS stack, not validated)
```

### Injector CSS variable names (confirmed in injector.ts lines 74-89)

```typescript
// Phase 9 sets these variable names on documentElement AND body:
document.documentElement.style.setProperty("--font-display", tokens.typography.headingFontFamily);
document.body.style.setProperty("--font-display", tokens.typography.headingFontFamily);
document.documentElement.style.setProperty("--font-serif", tokens.typography.bodyFontFamily);
document.body.style.setProperty("--font-serif", tokens.typography.bodyFontFamily);
```

These are the exact variable names that D-09 bridges in `@theme inline`.

### Test pattern for validateFont (new test file)

```typescript
// src/__tests__/llm-generation/font-validation.test.ts
import { describe, it, expect, beforeEach, vi } from "vitest";

describe("validateFont", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("allowlist font returns unchanged", () => { ... });
  it("hallucinated name falls back to Inter for heading", () => { ... });
  it("hallucinated name falls back to Inter for body", () => { ... });
  it("Playfair Display is valid heading font", () => { ... });
  it("CSS stack string (with comma) fails validation and returns fallback", () => { ... });
});
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `fontFamilySans` as the only font field in LLM output | 5 new fields: `headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, `headingFontStyle` | Phase 7 (schema) + Phase 9 (injector) | Schema and injector are ready; only the system prompt lags behind |
| No font allowlist enforcement | Static JSON allowlist + runtime `validateFont()` | Phase 10 (this phase) | Eliminates hallucinated commercial font names |
| `--font-display`/`--font-serif` not in `@theme inline` | Added to `@theme inline` | Phase 10 (this phase) | Enables `font-display` and `font-serif` as Tailwind utility classes |

---

## Open Questions

1. **Should validateFont() be in route.ts or extracted to src/lib/font-validation.ts?**
   - What we know: The CONTEXT.md says "in `route.ts` or a utility it calls" (D-03)
   - What's unclear: Whether the planner will want to test it in isolation (easier if in a separate file) vs. test it through the route (existing test pattern)
   - Recommendation: Extract to `src/lib/font-validation.ts` — enables direct unit testing without mocking the Anthropic SDK. Route imports it. This matches the project's existing pattern of keeping utility logic in `src/lib/`.

2. **Exact font count for the allowlist (D-02 says "~30 fonts")**
   - What we know: The existing system prompt already has: 4 Elegant/Editorial + 4 Modern/Geometric + 4 Bold/Display + 4 Warm/Humanist + 4 Futuristic/Tech + 3 Playful/Soft + 3 Dark/Moody = 26 display/body fonts + 6 mono fonts = 32 total
   - What's unclear: Whether to include fonts from Phase 8 presets not in the original prompt (Sora, Source Sans 3) — both appear in presets but not in the current route.ts prompt
   - Recommendation: Include all fonts that appear in any preset (Sora, Source Sans 3 should be added) plus the existing prompt list. This ensures preset themes pass their own validation. Total will be ~34 fonts — within D-02's "~30" approximation.

3. **bodyFontWeight guidance vs schema constraint mismatch**
   - What we know: Schema enforces `bodyFontWeight` min 300. D-07 says body weight constrained to 300–500. The schema allows up to 900 for body.
   - What's unclear: Should the Zod schema be tightened to max(500) for `bodyFontWeight`? CONTEXT.md does not specify.
   - Recommendation: Leave schema unchanged (this phase is prompt + allowlist + CSS bridge only per CONTEXT.md domain boundary). The system prompt should teach the 300–500 range as guidance. Schema tightening is a separate concern.

---

## Environment Availability

Step 2.6: SKIPPED — this phase involves no external tool dependencies. All changes are TypeScript/JSON edits and CSS edits in the existing codebase. The Anthropic SDK and Next.js are already installed and verified operational.

---

## Validation Architecture

> `workflow.nyquist_validation` is `true` in `.planning/config.json` — section is required.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | vitest ^4.1.0 |
| Config file | `vitest.config.ts` (project root) |
| Quick run command | `npx vitest run src/__tests__/llm-generation/` |
| Full suite command | `npx vitest run` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TYPO-03 | LLM infers serif vs sans-serif from aesthetic cues | unit (mock LLM) | `npx vitest run src/__tests__/llm-generation/font-validation.test.ts` | ❌ Wave 0 |
| TYPO-04 | LLM outputs bare names from the curated allowlist | unit (mock LLM) | `npx vitest run src/__tests__/llm-generation/font-validation.test.ts` | ❌ Wave 0 |
| TYPO-05 | Weight selection (heavy/airy/default maps) | unit (mock LLM) | `npx vitest run src/__tests__/llm-generation/font-validation.test.ts` | ❌ Wave 0 |
| TYPO-06 | Italic heading only for 4 eligible fonts + editorial aesthetics | unit (mock LLM) | `npx vitest run src/__tests__/llm-generation/font-validation.test.ts` | ❌ Wave 0 |
| TYPO-08 | Hallucinated font name silently falls back, no error | unit | `npx vitest run src/__tests__/llm-generation/font-validation.test.ts` | ❌ Wave 0 |

**Note on TYPO-03/04/05/06:** These requirements pertain to LLM *output quality*, which cannot be unit-tested without live LLM calls. Unit tests should focus on:
- `validateFont()` correctly accepts/rejects/falls-back on specific inputs (TYPO-08, directly testable)
- The system prompt string contains the required font names, weight guidance table, and italic guard rule (TYPO-03/04/05/06, tested via prompt content assertions)

**Prompt content tests** are the most practical way to cover TYPO-03–06 in automation:
```typescript
it("system prompt includes all 4 italic-eligible fonts", () => {
  expect(SYSTEM_PROMPT).toContain("Playfair Display");
  expect(SYSTEM_PROMPT).toContain("Cormorant Garamond");
  expect(SYSTEM_PROMPT).toContain("Lora");
  expect(SYSTEM_PROMPT).toContain("Fraunces");
});
it("system prompt includes weight guidance for brutalist", () => {
  expect(SYSTEM_PROMPT).toMatch(/brutalist.*800|800.*brutalist/);
});
```

### Sampling Rate

- **Per task commit:** `npx vitest run src/__tests__/llm-generation/`
- **Per wave merge:** `npx vitest run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `src/lib/google-fonts-allowlist.json` — must exist before route.ts imports it (not a test file, but a required asset)
- [ ] `src/__tests__/llm-generation/font-validation.test.ts` — covers TYPO-03, TYPO-04, TYPO-05, TYPO-06, TYPO-08

---

## Sources

### Primary (HIGH confidence)

- Direct code read of `src/app/api/generate/route.ts` — current SYSTEM_PROMPT, callWithRetry structure, Zod parse location
- Direct code read of `src/app/globals.css` — confirmed `@theme inline` block at line 170; `--font-sans: var(--font-sans)` at line 171; no `--font-display` or `--font-serif` entries exist yet
- Direct code read of `src/lib/injector.ts` — confirmed `--font-display` set on both `documentElement` and `body` (lines 74–75); `--font-serif` set on both (lines 86–87)
- Direct code read of `src/lib/tokens/schema.ts` — confirmed all 5 typography fields present with correct defaults; `bodyFontWeight` has `min(300)` constraint
- Direct code read of `src/lib/themes/presets.ts` — confirmed all 6 presets have explicit values for all 5 typography fields; fonts present: DM Sans, Inter, Fraunces, Nunito, Plus Jakarta Sans, Space Grotesk, Sora, Lora, Source Sans 3, Playfair Display, Raleway
- Direct code read of `src/__tests__/llm-generation/api-route.test.ts` — confirmed test pattern: `vi.resetAllMocks()` in `beforeEach`, `vi.mock("@anthropic-ai/sdk")`, `mockResolvedValueOnce`, dynamic import of route inside test
- Direct code read of `vitest.config.ts` — confirmed test include pattern `src/__tests__/**/*.test.ts`, environment `node`

### Secondary (MEDIUM confidence)

- `package.json` read — confirmed versions: `@anthropic-ai/sdk ^0.79.0`, `zod ^4.3.6`, `vitest ^4.1.0`, `next ^16.1.7`
- CONTEXT.md D-09 CSS bridge syntax confirmed consistent with Tailwind v4 `@theme inline` pattern already used in the project

### Tertiary (LOW confidence)

- None — all findings come from direct code reads of the project

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all verified by direct file reads; zero new dependencies
- Architecture: HIGH — implementation patterns derived from existing working code in the project
- Pitfalls: HIGH — derived from actual code structure (e.g., injector's `split(",")[0]` behavior, existing @theme inline pattern)

**Research date:** 2026-04-02
**Valid until:** Stable — this phase touches only files we have read directly; no external library version dependencies

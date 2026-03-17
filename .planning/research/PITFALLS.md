# Domain Pitfalls

**Domain:** UI Moodboard / Theme Generator Web App
**Project:** Moodboard Studio
**Researched:** 2026-03-17
**Confidence note:** External research tools unavailable. All findings are from domain knowledge (cutoff August 2025). Confidence levels reflect this. Verify critical claims before acting.

---

## Critical Pitfalls

Mistakes that cause rewrites, broken UIs, or fundamentally unusable features.

---

### Pitfall 1: LLM Outputs Semantically Invalid Color Values

**What goes wrong:** The LLM returns color values that parse as valid JSON but are semantically broken. Examples: hex values outside 3/6/8 digit format (`#GGH123`, `#12345`), HSL values with out-of-range components (`hsl(400, 150%, -10%)`), named colors that aren't valid CSS (`"warmgray"`, `"offwhite"`), or OKLCH values the LLM invented that aren't real (`oklch(1.2 0.5 400)`). Zod/JSON schema validation passes because the field is a string — but the browser renders nothing or `transparent`.

**Why it happens:** LLMs generate plausible-looking tokens based on training patterns. Color format consistency is not enforced by JSON schema (string type accepts anything). The LLM may also switch color formats mid-response (mixing hex, rgb, hsl, oklch), making normalization brittle.

**Consequences:** CSS variables are injected but render as invalid values. Components either inherit unexpected colors or render transparently. The UI looks broken in subtle ways — borders disappear, text becomes invisible — and the root cause is non-obvious.

**Prevention:**
- Define a strict color format contract in the LLM prompt (e.g., "all colors MUST be 6-digit hex"). One format, never mixed.
- Post-parse every color value through a validation function (regex for hex: `/^#[0-9A-Fa-f]{6}$/`). Reject the entire theme response if any field fails.
- Use structured output (OpenAI) or tool-use patterns (Anthropic) to constrain the schema, but treat this as defense-in-depth, not a guarantee.
- Have a fallback: if validation fails, retry the LLM call once, then fall back to the closest preset theme.

**Warning signs:**
- Components rendering with `transparent` backgrounds on first generation
- Inconsistent color formats in the LLM response (one field is hex, another is rgb)
- The LLM using descriptive names instead of values (`"primary": "a warm amber"`)

**Phase:** Address in Phase: LLM integration / theme generation core

---

### Pitfall 2: Missing Semantic Tokens Breaks Contrast Ratios Silently

**What goes wrong:** The LLM generates a visually appealing color palette but only at the palette level (`--color-blue-500: #3B82F6`). The semantic tokens derived from it (`--foreground`, `--muted-foreground`, `--card-foreground`) are either missing, left at their defaults, or derived incorrectly. Result: white text on a white background, or a 1.2:1 contrast ratio on body text.

**Why it happens:** The LLM is reasoning about aesthetic color choices, not WCAG contrast ratios. It does not automatically verify that `background` + `foreground` pairings meet 4.5:1. If the prompt doesn't explicitly require semantic tokens to be contrast-safe, they won't be.

**Consequences:** Generated themes look fine in screenshots but are unreadable in practice. Dark mode is especially vulnerable — the LLM generates dark backgrounds but forgets to lighten the foreground tokens.

**Prevention:**
- Include explicit contrast requirements in the LLM prompt: "ensure foreground on background has a minimum contrast ratio of 4.5:1."
- After receiving the theme, programmatically calculate contrast ratios for all foreground/background pairs using a WCAG algorithm (relative luminance formula). Flag pairs below 3:1 as errors, 3:1–4.5:1 as warnings.
- Build a contrast-check utility early and run it in the theme validation pipeline before applying any theme to the UI.

**Warning signs:**
- Themes where `--background` and `--foreground` are both in the same lightness range
- Muted text that disappears against card backgrounds
- Dark mode themes where `--muted-foreground` is a dark gray on a dark background

**Phase:** Address in Phase: LLM integration + design token layer

---

### Pitfall 3: shadcn/ui CSS Variable Naming Conflicts

**What goes wrong:** shadcn/ui uses a specific HSL-channel CSS variable convention: `--primary: 222.2 47.4% 11.2%` (space-separated HSL channels, not a full color value). Themes that inject `--primary: #1a2b3c` or `--primary: hsl(222, 47%, 11%)` break every shadcn component that uses `hsl(var(--primary))` because the `hsl()` wrapper is already in the component.

**Why it happens:** Developers — and LLMs — default to full color values. The shadcn convention is non-standard and counterintuitive. The LLM will almost certainly output hex or full hsl values unless explicitly instructed otherwise.

**Consequences:** All shadcn components render with completely wrong colors or as black/invalid. The failure is silent — CSS just ignores invalid `hsl()` calls, falling back to browser defaults or inherited values. Debugging is confusing because the variable is set but the component looks wrong.

**Prevention:**
- In the LLM prompt, provide the exact format: "shadcn/ui variables must use the format `H S% L%` (e.g., `222.2 47.4% 11.2%`) not hex or full hsl()."
- Include a format example for every color token type in the prompt.
- In the validation layer, check that shadcn-mapped tokens match the channel-only pattern `/^\d+\.?\d*\s+\d+\.?\d*%\s+\d+\.?\d*%$/`.
- Alternatively: accept hex from the LLM and convert programmatically to HSL channels before injection. This is more robust than relying on LLM format compliance.
- Note: If Tailwind v4 is used instead of v3, shadcn/ui's variable convention may change — verify against the version in use.

**Warning signs:**
- All component backgrounds rendering as black or transparent after theme injection
- CSS DevTools showing `hsl(#3b82f6)` — the `hsl()` wrapper wrapping a hex value

**Phase:** Address in Phase: design token layer / component library integration

---

### Pitfall 4: FOUC on Theme Application and Page Load

**What goes wrong:** There is a visible flash where the page renders with the default/browser theme before the saved theme's CSS variables are injected. This is most common on page reload when loading a saved theme from localStorage.

**Why it happens:** In Next.js (or any SSR/SSG framework), the HTML is rendered server-side without knowing the user's saved theme. The CSS variables are injected client-side via JavaScript after hydration. The browser paints the default-themed UI before the JS runs.

**Consequences:** Every page load briefly shows the wrong theme. For a tool whose entire purpose is visual aesthetics, this is a jarring UX defect.

**Prevention:**
- Inject a blocking `<script>` in `<head>` (before the body renders) that reads the saved theme from localStorage and applies the CSS variables immediately to `:root`. This script runs synchronously before any paint.
- Keep this script minimal and synchronous — no async, no module imports. It must complete before the first paint.
- In Next.js, place this in `app/layout.tsx` using `dangerouslySetInnerHTML` with `suppressHydrationWarning` on the html element.
- For themes stored elsewhere (IndexedDB, server), FOUC is much harder to prevent — keep theme data in localStorage specifically to enable this pattern.

**Warning signs:**
- A visible white flash or default-theme flash on hard reload
- Theme "jumping" from default to saved state after 100-200ms

**Phase:** Address in Phase: state persistence / saved themes

---

### Pitfall 5: Vercel Serverless Timeout on LLM Calls

**What goes wrong:** LLM API calls for theme generation — especially with image inputs — can take 15–45 seconds. Vercel's default serverless function timeout is 10 seconds on the Hobby plan, 60 seconds on Pro. On Hobby, non-streaming generation fails silently with a 504 gateway timeout. Even on Pro, complex image + text prompts may exceed 60 seconds under load.

**Why it happens:** LLM generation time scales with output token count. A full design token schema is large. Vision inputs add pre-processing time. Cold starts add 1–3 seconds before the API call even begins.

**Consequences:** The user clicks "Generate," waits 10+ seconds, gets a spinner, and then an error with no useful message. The UX for the core feature of the app is broken under normal usage conditions.

**Prevention:**
- Use streaming responses (Anthropic streaming / OpenAI streaming) and stream the token output to the client via a Server-Sent Events or streaming API route. The client starts receiving data within 1–2 seconds and can show progressive feedback.
- On Vercel, use Edge Runtime for streaming routes — Edge has a 30-second streaming timeout and no cold starts, vs Hobby serverless 10-second hard timeout.
- For non-streaming fallback, use Vercel Pro with `maxDuration: 60` in the route config.
- Show progress feedback: "Generating palette...", "Building typography tokens...", using streamed partial output if possible.

**Warning signs:**
- Testing on localhost succeeds but Vercel production silently times out
- No streaming — waiting for the full response before showing anything
- Using Hobby plan without Edge Runtime

**Phase:** Address in Phase: LLM integration / API route design

---

### Pitfall 6: Image Upload Payload Exceeds Vercel Limits

**What goes wrong:** Users upload reference images as base64-encoded strings in the request body to the serverless API route. Vercel has a 4.5MB body size limit for serverless functions. A high-resolution JPEG can be 3–8MB before base64 encoding, which adds ~33% overhead, pushing it to 4–11MB. Vercel silently rejects the request with a 413 error before the function runs.

**Why it happens:** Base64 encoding is the easy path for image-in-JSON-body transmission. Developers test with small images and don't hit the limit until real-world usage.

**Consequences:** Image upload appears to work during development (small test images) but fails in production for any real photo. The user gets a cryptic error.

**Prevention:**
- Enforce a client-side file size limit before upload (e.g., 2MB raw, which becomes ~2.7MB base64, safely under 4.5MB).
- Show a clear error message at file selection time if the file is too large, not at generation time.
- Consider client-side image resizing before encoding: resize to max 1024px on the longest side before converting to base64. Most LLMs only need thumbnail-quality images for aesthetic/mood extraction — a 1024px JPEG is sufficient.
- Do not rely on server-side rejection — validate on the client.

**Warning signs:**
- Testing with small PNG icons but the use case involves real photos
- No file size validation before the API call
- 413 errors appearing in production logs

**Phase:** Address in Phase: image upload / LLM integration

---

## Moderate Pitfalls

Mistakes that cause significant rework but not full rewrites.

---

### Pitfall 7: navigator.onLine is Unreliable for LLM Availability

**What goes wrong:** The app uses `navigator.onLine` to decide whether to show "Generate with AI" or "offline mode / presets only." `navigator.onLine` returns `true` when the device has any network connection — including a WiFi connection to a router with no internet, a corporate firewall blocking the LLM API, or a VPN that blocks external AI services.

**Why it happens:** `navigator.onLine` is a browser hint about network interface status, not actual internet reachability or LLM API availability.

**Consequences:** The user sees "Generate with AI" as enabled, clicks it, and gets a network error 10 seconds later. The offline fallback is not presented when it should be. This is confusing and breaks the promise of "presets keep the app fully usable."

**Prevention:**
- Treat `navigator.onLine === false` as a definitive offline signal (it is reliable for "definitely offline").
- Treat `navigator.onLine === true` as uncertain — the LLM call may still fail.
- Handle LLM API errors gracefully with a clear message: "Couldn't reach the AI — here are your preset themes instead." Automatically surface presets on API failure.
- Optionally: on app load, make a cheap health-check request (a short HEAD or minimal API call) to verify actual LLM reachability. Cache the result for 30 seconds.

**Warning signs:**
- The entire offline UX is gated solely on `navigator.onLine`
- No graceful degradation path when the LLM API returns a 5xx or timeout

**Phase:** Address in Phase: offline fallback / LLM integration

---

### Pitfall 8: Design Token Naming Inconsistency Across Theme System

**What goes wrong:** Early in development, token names are chosen ad hoc. By the time there are 5+ saved themes, names like `--primary`, `--brand`, `--accent`, `--highlight` coexist with no clear semantic distinction. The export format (CSS variables) includes names that conflict with Tailwind utility classes or shadcn defaults. When the component library uses `--primary` to mean "interactive element background" but the export names it `--brand-primary`, the mapping layer becomes a nest of special cases.

**Why it happens:** Token naming is deferred as a "we'll figure it out later" decision. The LLM will invent its own token names if not constrained. Multiple schema iterations accumulate naming drift.

**Consequences:** The CSS export feature produces variables that users can't drop into a real project without manual renaming. The mapping layer between LLM output and shadcn variables becomes increasingly fragile.

**Prevention:**
- Define the canonical token schema before writing the LLM prompt. Treat it as a contract: these exact names, no others.
- Align token names with shadcn/ui defaults where possible (`--background`, `--foreground`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`).
- The LLM prompt should include the exact token list, not ask the model to invent names.
- The JSON schema used for validation should mirror the token contract exactly — extra keys are an error.

**Warning signs:**
- The LLM prompt says "generate a color palette" without specifying token names
- Multiple themes in development with different key structures
- A mapping function with more than 10 special cases

**Phase:** Address in Phase: design token schema definition (must be resolved before LLM prompt is written)

---

### Pitfall 9: Dark Mode State and CSS Variable Injection Race

**What goes wrong:** The app supports light and dark variants of each theme. The dark mode state is stored separately from the theme. On load, both the theme CSS variables and the dark/light mode class need to be applied to the document root. If these are applied in separate React effects, there is a render between them where one is applied and the other isn't — producing a briefly incorrect combined state (e.g., light-mode colors with a dark-mode class, or vice versa).

**Why it happens:** Dark mode toggle and theme selection are often implemented as separate state slices with separate `useEffect` calls. React batches state updates but not DOM mutations in separate effects.

**Consequences:** A subtle, intermittent flash of the wrong theme/dark-mode combination on load. Most noticeable on hard reload or when switching themes while dark mode is active.

**Prevention:**
- Apply both the theme CSS variables and the dark/light class in a single synchronous blocking script in `<head>` (same pattern as FOUC prevention above). Read both values from localStorage and apply atomically before first paint.
- In the React app, treat the "apply theme to DOM" operation as a single side effect that sets all relevant root attributes/classes at once.
- Store theme and dark mode preference together in a single localStorage key to simplify the blocking script.

**Warning signs:**
- Dark mode and theme selection implemented as entirely separate React contexts with separate storage keys
- No blocking script in `<head>` for initial application

**Phase:** Address in Phase: theme application / dark mode integration

---

### Pitfall 10: Over-Engineered Example Pages Become a Maintenance Burden

**What goes wrong:** The example pages (landing page, admin panel, tables page, cards page) are built with real-world complexity — responsive layouts, interactive states, data tables with sorting, modals, animations. Every time a new token is added to the theme schema, or a component library version is updated, all four pages need auditing. Testing theme application requires checking 40+ distinct UI patterns.

**Why it happens:** The instinct is to make example pages as realistic as possible to prove the theme works. Realistic pages are complex, and complexity multiplies maintenance cost.

**Consequences:** Adding a new token type (e.g., adding `--chart-1` through `--chart-5`) requires touching all four pages. The example pages drift from the theme schema. Bugs are hard to isolate because the page is too complex.

**Prevention:**
- Build example pages as "component showcases" not real applications. Each page surfaces a specific set of design tokens through representative components — not a working feature.
- Establish a clear mapping: which tokens are exercised by which page. Landing page = marketing tokens (primary, accent, hero typography). Admin = muted tones, tables, forms. Cards = surfaces, shadows, border-radius.
- Keep example pages as thin wrappers around component library primitives — no custom business logic, no real data fetching. Static, declarative.
- Design the component surface area before building the pages, so you know exactly which shadcn components to include.

**Warning signs:**
- Example pages have state, API calls, or complex interactivity
- It takes more than an hour to update all example pages when the token schema changes
- Different example pages use the same token categories (redundant coverage)

**Phase:** Address in Phase: example page design

---

### Pitfall 11: localStorage Theme Storage Hits Size Limits with Many Saved Themes

**What goes wrong:** Each saved theme stores a full design token object (30–60 key/value pairs) plus metadata (name, prompt, timestamp, optional preview image). At 50–100 saved themes, the localStorage footprint is still small (well under 5MB). But if preview thumbnails (base64 screenshots or palette swatches as data URIs) are stored alongside the theme object, size grows rapidly. A single 200x200 base64 PNG swatch is 30–50KB. At 100 themes, that's 3–5MB — hitting localStorage limits on some browsers (5MB cap) and causing silent write failures.

**Why it happens:** Storing a visual preview alongside the theme feels natural and avoids regenerating previews. Base64 encoding is easy. The size issue only appears after accumulation.

**Consequences:** `localStorage.setItem` throws a `QuotaExceededError` (which many implementations silently swallow), and the most recently saved theme is lost without the user knowing.

**Prevention:**
- Never store base64 image data in localStorage alongside theme objects. Generate previews dynamically from the token values (CSS gradients / color swatches computed from the stored token data).
- Store only serializable token values and metadata. Enforce a max serialized size per theme (e.g., warn if any single theme entry exceeds 5KB).
- Wrap all `localStorage.setItem` calls in try/catch and surface quota errors with a user-visible message: "Storage is full — consider deleting old themes."
- For the personal use case, 50 themes is generous — consider a soft cap with a warning at 30.

**Warning signs:**
- Theme objects include `previewImage` or `thumbnail` fields
- `localStorage.setItem` calls without error handling
- No cap or warning on the number of saved themes

**Phase:** Address in Phase: theme persistence / saved themes

---

### Pitfall 12: Zod Schema Drift from LLM Prompt Contract

**What goes wrong:** The Zod schema used to validate the LLM's JSON output and the token names listed in the LLM prompt are maintained separately. Over iterations, the LLM prompt is updated to add a new token (`--ring-offset`) but the Zod schema isn't, or vice versa. The result: valid LLM output fails Zod validation, or Zod accepts output missing a required token that the UI depends on.

**Why it happens:** The prompt is a string (or template), the schema is code. They live in different files and are edited independently. No automated enforcement of their relationship.

**Consequences:** Intermittent generation failures that are hard to reproduce. Themes missing tokens render broken components (e.g., `--ring` is undefined so focus rings disappear).

**Prevention:**
- Define the canonical token list as a single source of truth (a TypeScript const or enum). Generate both the Zod schema and the LLM prompt's token list from this single source.
- If maintaining them separately, add a CI/unit test that extracts token names from the Zod schema and verifies they match the token list in the prompt template.
- Keep the prompt template in a `.ts` file (not a `.txt` or `.md`), colocated with the schema, making divergence visible in code review.

**Warning signs:**
- The LLM prompt is a long string in a separate markdown or text file
- The Zod schema and the prompt were last edited at different times
- There is no test covering the relationship between prompt and schema

**Phase:** Address in Phase: LLM integration / schema design

---

## Minor Pitfalls

Annoyances that add hours of debugging but don't block features.

---

### Pitfall 13: Tailwind Purging Generated CSS Variable Names

**What goes wrong:** When CSS variable names are constructed dynamically in JavaScript (e.g., `document.documentElement.style.setProperty('--' + tokenName, value)`), Tailwind's JIT/purge has no issue because Tailwind doesn't manage these variables. However, if utility classes are generated dynamically based on token names (e.g., `bg-[var(--primary)]`), Tailwind's content scanning won't find these dynamically assembled class strings and will purge them from the production bundle.

**Prevention:** Never dynamically assemble Tailwind utility class strings. Use CSS variable injection via `style.setProperty` only — do not pass token names into Tailwind class templates. Theming works through CSS variables, not through dynamic Tailwind classes.

**Warning signs:** Styles that work in dev (JIT on-demand) but vanish in production builds.

**Phase:** Address in Phase: component library integration

---

### Pitfall 14: LLM Retry Logic Generating Duplicate Saved Themes

**What goes wrong:** The user clicks "Generate," the LLM call succeeds, but the UI shows an error (e.g., due to a JSON parse error in the response handler). The user clicks "Generate" again. Two nearly identical themes are saved without the user realizing the first save happened.

**Prevention:** Separate the LLM call (which may succeed) from the UI confirmation (which should be explicit). Only save a theme to localStorage on explicit user action ("Save this theme"), not automatically on generation. Auto-generation-then-auto-save creates duplicates when retries happen.

**Phase:** Address in Phase: theme generation UX

---

### Pitfall 15: CSS Custom Property Inheritance Causing Unexpected Token Bleed

**What goes wrong:** CSS custom properties (variables) are inherited by all descendants of the element they're set on. If theme variables are applied to `:root`, they affect every element including third-party embedded components (e.g., a date picker, a code syntax highlighter) that happen to use the same variable names (`--primary`, `--background`). The embedded component's styling is overridden unexpectedly.

**Prevention:** For the personal tool scope, this is unlikely to cause real issues. However, if adding third-party widgets, scope the theme variable application to a container element rather than `:root` if conflicts are observed. For shadcn/ui, applying to `:root` is the correct and expected pattern — the risk is with non-shadcn components.

**Phase:** Minor — note in Phase: component library integration

---

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| LLM prompt design | Inventing token names / color formats | Define token schema first; include exact names and format in prompt |
| LLM integration / API route | Vercel timeout on 10s Hobby plan | Use Edge Runtime + streaming from the start |
| Image upload handling | 4.5MB Vercel body limit with base64 | Client-side resize + size validation before upload |
| Design token schema | Naming drift between prompt and Zod schema | Single source of truth for token names |
| CSS variable injection | FOUC on page load / reload | Blocking `<head>` script reading localStorage |
| shadcn/ui integration | HSL channel format vs full color values | Validate format post-parse; convert programmatically from hex |
| Dark mode | Race between theme + dark mode class on load | Apply both atomically in the blocking script |
| Color generation | Contrast ratio violations | Post-generation contrast check before UI application |
| Example pages | Over-engineering / maintenance burden | Component showcase, not working applications |
| Theme persistence | localStorage quota exceeded with previews | No base64 images in storage; soft theme count cap |
| Offline detection | `navigator.onLine` false positives | Degrade gracefully on API error, not just on `false` flag |
| State management | Duplicate themes from retry | Manual save only; never auto-save on generation |

---

## Sources

- shadcn/ui theming documentation (CSS variable convention: HSL channel format) — MEDIUM confidence (training data, August 2025 cutoff)
- Vercel serverless function limits (4.5MB body, 10s Hobby timeout, 60s Pro timeout) — MEDIUM confidence (training data; verify current limits at vercel.com/docs)
- WCAG contrast ratio requirements (4.5:1 normal text, 3:1 large text) — HIGH confidence (stable specification)
- `navigator.onLine` reliability limitations — HIGH confidence (well-documented browser behavior)
- localStorage quota (5MB typical browser limit, `QuotaExceededError`) — HIGH confidence (stable browser behavior)
- Base64 encoding overhead (~33% size increase) — HIGH confidence (mathematical property)
- CSS custom property inheritance behavior — HIGH confidence (CSS specification)
- Tailwind JIT purge behavior with dynamic class strings — HIGH confidence (well-documented Tailwind behavior)
- Anthropic/OpenAI structured output limitations — MEDIUM confidence (training data; behavior may have improved post-August 2025)

**Verification note:** External research tools (WebSearch, WebFetch) were unavailable during this research session. All findings are based on training knowledge. Critical claims about Vercel limits, shadcn/ui variable conventions, and LLM API behavior should be verified against current official documentation before implementation.

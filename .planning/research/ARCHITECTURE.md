# Architecture Patterns

**Domain:** UI moodboard / theme generator web app
**Researched:** 2026-03-17
**Confidence:** HIGH for CSS variables + shadcn/ui, HIGH for Vercel serverless patterns, MEDIUM for multimodal LLM integration patterns

---

## Recommended Architecture

The app is a single-page Next.js application deployed on Vercel. All persistence lives in `localStorage`. LLM calls go through a thin Vercel API route that proxies to a multimodal model API. The entire theming layer runs client-side via CSS custom property injection on `:root`. No database.

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser (Next.js App Router)          │
│                                                             │
│  ┌─────────────┐    ┌──────────────┐    ┌───────────────┐  │
│  │ Theme Input │───▶│ Theme Store  │───▶│ CSS Injector  │  │
│  │  (UI layer) │    │ (Zustand)    │    │ (DOM layer)   │  │
│  └─────────────┘    └──────┬───────┘    └───────┬───────┘  │
│         │                  │                    │           │
│         ▼                  ▼                    ▼           │
│  ┌─────────────┐    ┌──────────────┐    ┌───────────────┐  │
│  │ LLM Client  │    │ Saved Themes │    │ Example Pages │  │
│  │  (fetch)    │    │ (localStorage│    │ (shadcn/ui)   │  │
│  └──────┬──────┘    └──────────────┘    └───────────────┘  │
│         │                                                   │
└─────────┼───────────────────────────────────────────────────┘
          │ HTTP POST
          ▼
┌─────────────────────┐
│  Vercel API Route   │
│  /api/generate-theme│
│  (Node.js runtime)  │
└──────────┬──────────┘
           │ HTTPS
           ▼
┌─────────────────────┐
│  Multimodal LLM API │
│  (Anthropic/OpenAI) │
└─────────────────────┘
```

---

## Component Boundaries

| Component | Responsibility | Communicates With |
|-----------|---------------|-------------------|
| **ThemeInputPanel** | Accepts text prompt + optional image upload; triggers generation | ThemeStore (dispatch), LLMClient |
| **LLMClient** | Encodes image to base64, POSTs to `/api/generate-theme`, returns parsed ThemeToken object | Vercel API Route, ThemeStore |
| **ThemeStore** (Zustand) | Holds: `activeTheme`, `savedThemes[]`, `presets[]`, `status` (loading / offline / error) | CSS Injector, ThemeInputPanel, ThemeSidebar, ExportService |
| **CSS Injector** | Reads `activeTheme` tokens, writes them as CSS custom properties on `document.documentElement` | Browser DOM only |
| **ThemeSidebar** | Displays preset and saved themes; handles apply / save / delete | ThemeStore |
| **ExamplePageRouter** | Routes between landing / admin / tables / cards example pages | ThemeContext (passive consumer) |
| **Example Pages** (4x) | Render realistic UI layouts using only shadcn/ui components and CSS variables | No upstream communication — pure consumers |
| **ExportService** | Serializes active or saved theme to CSS variable block or JSON; triggers download | ThemeStore (read only) |
| **OfflineDetector** | Monitors `navigator.onLine` + API health; writes `isOffline` to ThemeStore | ThemeStore |
| **Vercel API Route** | Receives prompt + base64 image, builds multimodal LLM request, streams or returns JSON | LLM vendor API |

---

## Data Flow

### Theme Generation (online, text + image)

```
User types prompt → ThemeInputPanel
ThemeInputPanel reads image file → FileReader.readAsDataURL() → base64 string
ThemeInputPanel dispatches generateTheme(prompt, base64Image) → LLMClient

LLMClient POSTs to /api/generate-theme:
  { prompt: string, imageBase64?: string, imageMimeType?: string }

Vercel API Route:
  - Builds messages array: [{ role: "user", content: [text_block, image_block] }]
  - Calls LLM vendor (Anthropic messages API or OpenAI chat completions)
  - Returns: { theme: ThemeTokens } as JSON

LLMClient parses response → ThemeTokens object
ThemeStore.setActiveTheme(tokens)
CSS Injector sees store change → writes CSS custom properties to :root
Example pages re-render via CSS cascade (no React re-render needed for color/type changes)
```

### CSS Variable Injection

```typescript
// The core mechanism — runs on every activeTheme change
function injectTheme(tokens: ThemeTokens): void {
  const root = document.documentElement;
  // shadcn/ui variables
  root.style.setProperty('--background', tokens.colors.background);
  root.style.setProperty('--foreground', tokens.colors.foreground);
  root.style.setProperty('--primary', tokens.colors.primary);
  root.style.setProperty('--primary-foreground', tokens.colors.primaryForeground);
  root.style.setProperty('--secondary', tokens.colors.secondary);
  root.style.setProperty('--muted', tokens.colors.muted);
  root.style.setProperty('--accent', tokens.colors.accent);
  root.style.setProperty('--border', tokens.colors.border);
  root.style.setProperty('--radius', tokens.shape.borderRadius);
  // Typography
  root.style.setProperty('--font-sans', tokens.typography.fontFamily);
  root.style.setProperty('--font-heading', tokens.typography.headingFamily);
  // Motion
  root.style.setProperty('--transition-speed', tokens.motion.transitionSpeed);
}
```

shadcn/ui components already consume these exact variable names. No component changes needed — CSS cascade handles everything.

### Theme Persistence

```
ThemeStore.saveTheme(theme) → localStorage.setItem('moodboard:saved', JSON.stringify(savedThemes))
App load → ThemeStore hydrates from localStorage
```

### Offline Fallback

```
OfflineDetector: window.addEventListener('offline', ...) fires
→ ThemeStore.setOffline(true)
ThemeInputPanel: shows offline banner, disables generate button
ThemeSidebar: presets remain fully clickable (no LLM needed)
User selects preset → ThemeStore.setActiveTheme(preset) → CSS injection proceeds normally
```

### Export

```
User clicks Export (CSS) or Export (JSON)
ExportService.toCSSVariables(theme) → string blob
ExportService.toJSONTokens(theme) → JSON blob
window.URL.createObjectURL(blob) → anchor download trigger
```

---

## Design Token Schema

The canonical data structure for a theme. Every component in the system passes this shape.

```typescript
interface ThemeTokens {
  id: string;                    // uuid, generated on creation
  name: string;                  // "Brutalist Noir", "Soft Pastel", etc.
  createdAt: string;             // ISO date string
  source: 'llm' | 'preset';

  colors: {
    background: string;          // hsl(x x% x%) — shadcn format
    foreground: string;
    card: string;
    cardForeground: string;
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    muted: string;
    mutedForeground: string;
    accent: string;
    accentForeground: string;
    destructive: string;
    border: string;
    input: string;
    ring: string;
  };

  typography: {
    fontFamily: string;          // Google Fonts name or system stack
    headingFamily: string;       // may differ from body
    baseFontSize: string;        // "16px"
    lineHeight: string;          // "1.6"
    headingWeight: string;       // "700"
  };

  shape: {
    borderRadius: string;        // "0.5rem" — maps to --radius
    borderWidth: string;         // "1px"
  };

  spacing: {
    scale: string;               // "comfortable" | "compact" | "spacious"
    // Translates to specific spacing multipliers in CSS
  };

  motion: {
    transitionSpeed: string;     // "150ms" | "300ms" | "0ms" (for reduced-motion)
    easing: string;              // "ease-in-out"
  };

  meta: {
    mood: string;                // The original prompt or mood descriptor
    darkVariant?: ThemeTokens;   // Optional auto-generated dark mode version
  };
}
```

**Validation:** Use Zod schema at API route boundary to reject malformed LLM output before it reaches the store. This prevents CSS injection of invalid values (e.g., XSS via property values).

---

## Patterns to Follow

### Pattern 1: CSS Custom Property Injection on `:root`

**What:** All theme values are written as CSS custom properties directly to `document.documentElement.style`. Components never receive theme props — they consume variables via CSS only.

**When:** Any time a new theme is activated (LLM result, preset select, saved theme load).

**Why this pattern:** shadcn/ui's entire component library is built on this exact variable convention (`--background`, `--primary`, etc.). Writing to `:root` means all components update simultaneously via CSS cascade, with zero React re-renders. Instant visual feedback.

**Example:**
```typescript
// In a Zustand store subscription
useEffect(() => {
  return useThemeStore.subscribe(
    (state) => state.activeTheme,
    (theme) => { if (theme) injectTheme(theme); }
  );
}, []);
```

### Pattern 2: LLM Prompt Engineering for Structured Output

**What:** The system prompt instructs the LLM to return ONLY valid JSON matching the ThemeTokens schema. The user prompt is appended. No natural language preamble.

**When:** Every `/api/generate-theme` call.

**Example system prompt excerpt:**
```
You are a UI theme generator. Return ONLY a JSON object matching this TypeScript interface: [schema].
All color values must use HSL format: "hsl(240 10% 3.9%)". No markdown, no explanation, just JSON.
```

**Why structured output:** Eliminates parsing fragility. Use `response_format: { type: "json_object" }` (OpenAI) or Anthropic's prefill technique to enforce JSON-only responses.

### Pattern 3: Preset Themes as Static Data

**What:** 6-10 preset themes are static TypeScript objects (type: `ThemeTokens`) colocated in `src/lib/presets/`. No fetch required.

**When:** App loads, offline mode, user browsing inspiration.

**Why:** Zero-dependency fallback. Presets are indistinguishable from LLM themes in the store — same shape, same injection path. No special casing needed.

### Pattern 4: Vercel Node.js API Route (not Edge) for LLM Calls

**What:** Use a standard Node.js runtime API route at `/api/generate-theme/route.ts`, not the Edge runtime.

**When:** LLM API calls.

**Why not Edge:** Edge runtime has a 4MB payload limit and no Node.js Buffer API (needed for image processing). Node.js runtime supports larger request bodies (up to 4.5MB default, configurable to 50MB) and has access to full Node.js APIs. The latency difference is negligible for LLM calls which are bottlenecked by the model response time anyway.

```typescript
// /api/generate-theme/route.ts
export const runtime = 'nodejs'; // explicit, not 'edge'
export const maxDuration = 60;   // Vercel hobby: 60s, pro: 300s

export async function POST(req: Request) {
  const { prompt, imageBase64, imageMimeType } = await req.json();
  // build + call LLM
}
```

### Pattern 5: Image Encoding in the Browser

**What:** Image files are encoded to base64 in the browser before being sent to the API route. The API route forwards the base64 data to the LLM.

**When:** User attaches a reference image.

**Why in-browser encoding:** Keeps the API route stateless (no file storage, no multipart form parsing). The LLM APIs (Anthropic, OpenAI) accept base64-encoded image data directly in the message content array.

```typescript
// Browser-side encoding
async function encodeImageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
```

Constraint: Keep image size reasonable (< 5MB) to stay within API route body limits. Add client-side file size validation.

---

## Anti-Patterns to Avoid

### Anti-Pattern 1: Storing Theme as React Context

**What:** Threading active theme through React Context and passing color values as props to every component.

**Why bad:** Components must explicitly receive and use theme props. shadcn/ui components don't accept custom color props — they read CSS variables. This creates a split system where some components get themed (custom ones with props) and others don't (shadcn/ui ones via CSS). Results in inconsistency and massive prop-drilling overhead.

**Instead:** CSS custom property injection on `:root`. All components — shadcn/ui and custom alike — update via CSS cascade. React Context is only needed to expose `applyTheme` / `saveTheme` actions, not theme values themselves.

### Anti-Pattern 2: Tailwind Config Regeneration at Runtime

**What:** Attempting to modify `tailwind.config.js` at runtime or regenerate CSS utility classes dynamically when a theme changes.

**Why bad:** Tailwind generates CSS at build time (or in JIT dev mode). You cannot change Tailwind color utilities at runtime in a deployed app. This is a complete dead end for dynamic theming.

**Instead:** Use CSS custom properties exclusively for theme values. Tailwind's `bg-background`, `text-foreground` etc. utilities already reference CSS variables in shadcn/ui setups — so changing the variable changes what the utility resolves to. This is the correct and supported pattern.

### Anti-Pattern 3: Calling LLM API Directly from the Browser

**What:** Making `fetch()` calls directly to Anthropic or OpenAI APIs from client-side code, embedding the API key in the browser.

**Why bad:** API key is exposed in browser devtools / network tab. Any visitor can extract and abuse the key.

**Instead:** Always proxy through a Vercel API route. The API key lives in Vercel environment variables, never reaches the client. The API route is also the right place for rate limiting, input validation, and Zod schema enforcement.

### Anti-Pattern 4: CSS-in-JS Runtime Theme Injection (emotion, styled-components)

**What:** Using a runtime CSS-in-JS library as the theming mechanism.

**Why bad:** Adds significant bundle weight, requires a separate theming API incompatible with shadcn/ui's CSS variable approach, and creates a second theming system. shadcn/ui is not built for this pattern.

**Instead:** Native CSS custom properties. Zero dependency, zero bundle cost, native browser support.

### Anti-Pattern 5: Separate Dark Mode Theme Store

**What:** Treating "light mode" and "dark mode" as fundamentally different themes that require separate storage and switching logic.

**Why bad:** Complexity explosion. Every saved theme now needs a dark variant; the UI must surface two views per theme.

**Instead:** Ship with a `prefers-color-scheme` CSS media query fallback using shadcn/ui's standard `.dark` class convention. For LLM-generated themes, optionally generate a dark variant token set and store it in `meta.darkVariant`. Keep the switching mechanism simple: toggle a `.dark` class on `<html>`. This is the shadcn/ui documented approach.

---

## Component Build Order

Dependencies flow upward — build lower layers before higher ones.

```
Layer 0: Token Schema + Validation
  └─ Define ThemeTokens TypeScript interface
  └─ Define Zod validation schema
  └─ This has no dependencies; everything else depends on it

Layer 1: CSS Injector
  └─ Depends on: ThemeTokens schema
  └─ Pure function: tokens → DOM side effects
  └─ Build and test in isolation before connecting to store

Layer 2: Preset Themes (static data)
  └─ Depends on: ThemeTokens schema
  └─ 6-10 hand-crafted preset objects
  └─ Enables manual testing of CSS Injector without LLM

Layer 3: ThemeStore (Zustand)
  └─ Depends on: ThemeTokens schema, CSS Injector, Preset Themes
  └─ Manages: activeTheme, savedThemes, presets, status
  └─ Wires store subscription to CSS Injector

Layer 4: Example Pages (shadcn/ui components)
  └─ Depends on: CSS Injector (via ThemeStore)
  └─ Build as static layout-only pages first (no theme logic)
  └─ They "just work" once CSS variables are injected — no theme-awareness code needed
  └─ Build order: landing → cards → admin → tables (complexity ascending)

Layer 5: ThemeSidebar + ThemeInputPanel (UI)
  └─ Depends on: ThemeStore
  └─ Sidebar reads savedThemes + presets; dispatches applyTheme
  └─ InputPanel reads status; dispatches generateTheme

Layer 6: LLMClient + Vercel API Route
  └─ Depends on: ThemeTokens schema (Zod), ThemeStore
  └─ API route: prompt + base64 → ThemeTokens JSON
  └─ LLMClient: browser fetch wrapper, error handling, status updates

Layer 7: OfflineDetector
  └─ Depends on: ThemeStore
  └─ Writes isOffline flag; ThemeInputPanel responds

Layer 8: ExportService
  └─ Depends on: ThemeStore (read only)
  └─ Last to build — purely additive, no dependencies break if deferred
```

---

## Scalability Considerations

This is a personal tool. Scalability is defined as "continues to work well as theme count grows."

| Concern | At 10 themes | At 100 themes | At 500 themes |
|---------|--------------|---------------|---------------|
| localStorage | ~50KB, trivial | ~500KB, fine | ~2.5MB, approaching limit (~5MB) |
| Sidebar UX | Flat list fine | Needs search/filter | Needs categories or tagging |
| CSS injection speed | Instant | Instant | Instant (DOM operation, not data) |
| LLM API cost | Negligible | Negligible | Negligible (personal use) |

**Decision:** localStorage is sufficient for the personal-tool scope. If themes exceed 100, add a simple text search filter to the sidebar. No backend migration needed until 500+ themes.

---

## Key Architecture Decisions

| Decision | Chosen Approach | Rejected Alternative | Rationale |
|----------|----------------|---------------------|-----------|
| Theming mechanism | CSS custom properties on `:root` | React Context + props, CSS-in-JS | Native, zero-cost, compatible with shadcn/ui |
| Theme persistence | localStorage | IndexedDB, file system | Sufficient for personal tool, zero setup |
| API architecture | Single Node.js API route | Edge function, BFF with DB | Simplest path; Edge limits are a real concern with image payloads |
| LLM output format | Structured JSON with Zod validation | Free text parsed with regex | Reliability; LLMs reliably return JSON when instructed |
| Image encoding | Base64 in browser | Multipart form, presigned S3 URL | Stateless API route; LLMs accept base64 directly |
| Dark mode | `.dark` class on `<html>` | Separate dark theme store | shadcn/ui documented pattern; minimal overhead |
| State management | Zustand | Redux, Jotai, React Context | Minimal boilerplate; built-in `subscribeWithSelector` for CSS injection trigger |

---

## Sources

- shadcn/ui theming convention and CSS variable names: established in shadcn/ui documentation and widely confirmed across community projects (HIGH confidence — training knowledge aligned with official docs pattern)
- Vercel Node.js vs Edge runtime tradeoffs: Vercel documentation on function runtimes, payload limits (HIGH confidence)
- Anthropic / OpenAI multimodal API: base64 image input in message content arrays (HIGH confidence for both APIs as of 2025)
- CSS custom property injection as theming mechanism: W3C specification + broad framework adoption (HIGH confidence)
- Zustand `subscribeWithSelector` middleware for reactive CSS injection: Zustand v4+ documented pattern (HIGH confidence)
- Structured JSON output via system prompts: widely established LLM prompt engineering practice (HIGH confidence)
- localStorage 5MB browser limit: established browser specification (HIGH confidence)
- Note: WebFetch, WebSearch, and Context7 tools were unavailable in this research session. All findings drawn from training knowledge. Recommend verifying Vercel payload limit specifics and current LLM API image encoding formats before implementation.

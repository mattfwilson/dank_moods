# Technology Stack

**Project:** Moodboard Studio
**Researched:** 2026-03-17
**Confidence note:** Web search and WebFetch tools were unavailable during this session. All findings are from training data (cutoff August 2025). Versions marked HIGH are stable majors confirmed pre-cutoff; versions marked MEDIUM should be spot-checked against npm or official changelogs before locking.

---

## Recommended Stack

### Core Framework

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Next.js | 15.x | App shell, API routes, SSG | App Router + Server Components give clean client/server split. API routes handle LLM calls server-side so the API key never ships to the browser. `next export` / Vercel static output works cleanly. **Confidence: HIGH** |
| React | 19.x | UI runtime | Peer dep of Next.js 15. Concurrent features (useTransition) useful for live theme preview without blocking input. **Confidence: HIGH** |
| TypeScript | 5.x | Type safety | Typed design token interfaces prevent token key typos at compile time — critical when token shapes are LLM-generated. **Confidence: HIGH** |

### Component Library & Theming Layer

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| shadcn/ui | latest (not semver — copy-in model) | Component library | Ships components as source files into `/components/ui/`. The entire theming system is a single CSS variable layer in `globals.css` — you change variable values and every component re-themes instantly. This is the exact architecture needed. Covers all required page patterns (tables, cards, forms, nav, modals). **Confidence: HIGH** |
| Radix UI Primitives | 2.x | Underlying headless primitives | shadcn/ui wraps Radix. Accessible by default. No additional installation needed beyond shadcn. **Confidence: HIGH** |
| Tailwind CSS | 4.x | Utility styling | shadcn/ui v2+ requires Tailwind 4. CSS-first config (no `tailwind.config.js`) aligns well with design token injection at runtime. **Confidence: MEDIUM — Tailwind 4 was released early 2025; shadcn/ui support shipped mid-2025; verify shadcn Tailwind 4 compatibility is stable** |

### Design Token Layer

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| CSS Custom Properties (native) | — | Runtime token application | The live theming mechanism. shadcn/ui already uses `--background`, `--foreground`, `--primary`, `--radius`, etc. Generated tokens are injected as `:root` overrides. Zero runtime overhead, instant application. **Confidence: HIGH** |
| Style Dictionary | 4.x | Token export (CSS vars + JSON) | The standard tool for transforming a token JSON source into CSS variables, JSON, SCSS, iOS, Android outputs. v4 added native W3C DTCG token format support. Use for the export feature only — not for runtime. **Confidence: MEDIUM — Style Dictionary v4 was in active development pre-cutoff; W3C DTCG support was the headline feature; verify v4 is stable release, not RC** |
| W3C Design Token Community Group (DTCG) format | Draft spec | Token schema standard | Structures exported JSON with `$value`, `$type`, `$description` keys. Style Dictionary v4 speaks this natively. Adopting this format makes exports interoperable with Figma tokens, Token Studio, and future tooling. **Confidence: MEDIUM — spec was in draft, widely adopted in practice** |

### LLM Integration

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Vercel AI SDK | 4.x (`ai` package) | LLM orchestration, streaming | The standard abstraction for LLM calls in Next.js/Vercel apps. Provider-agnostic (Anthropic, OpenAI, Google). Built-in streaming, tool calls, image input via multimodal messages. `useChat` / `streamText` hooks integrate cleanly with React. **Confidence: HIGH** |
| Anthropic Claude 3.5 Sonnet (or 3.7 Sonnet) | API | Primary theme generator | Best multimodal instruction-following for structured JSON output. Vision capability handles reference images. Claude returns well-structured JSON reliably when prompted with a schema. Fast enough for interactive use. **Confidence: HIGH for capability; MEDIUM for model name — verify latest Sonnet tier name at time of build** |
| OpenAI GPT-4o | API | Secondary / fallback LLM | If Claude unavailable or user prefers OpenAI. Vercel AI SDK makes swapping providers trivial. Same multimodal capability. **Confidence: HIGH** |
| Zod | 3.x | Token schema validation | Validate LLM JSON output against a typed token schema before applying to the UI. Essential — LLMs occasionally hallucinate token values. **Confidence: HIGH** |

### State Management

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Zustand | 5.x | App state (active theme, saved themes list, UI state) | Lightweight, no boilerplate. Persist middleware handles localStorage serialization in one line. Better DX than Redux for a solo app of this scale. React Context would work but gets messy with theme switching triggers. **Confidence: HIGH** |
| Zustand persist middleware | (bundled) | localStorage persistence | `zustand/middleware` `persist` wraps any store with automatic JSON serialization to localStorage. Handles saved themes and current active theme. No extra dependencies. **Confidence: HIGH** |

### Image Handling (Reference Image Input)

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Browser FileReader API | native | Image-to-base64 for LLM | Reference images are converted to base64 data URLs client-side, then passed as multimodal message content to the LLM API route. No upload service needed — all in-memory. **Confidence: HIGH** |
| react-dropzone | 14.x | Drag-and-drop image input UX | The standard React drag/drop file input library. Handles file type validation, previews. Integrates with FileReader. **Confidence: HIGH** |

### Export & Download

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Browser File System Access API / Blob download | native | Export tokens as files | For CSS variable export: construct a string and trigger a `<a download>` blob URL. Simple, no dependencies, works fully client-side. Style Dictionary runs either server-side in an API route or is invoked in a Web Worker for JSON export. **Confidence: HIGH** |

### Infrastructure & Deployment

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Vercel | — | Hosting + serverless functions | LLM API calls must be server-side (to protect API keys). Next.js API routes become Vercel serverless functions automatically. Static pages are CDN-served. Free tier is sufficient for a personal tool. **Confidence: HIGH** |
| Vercel Edge Config or environment variables | — | API key storage | LLM API keys go in Vercel environment variables, never in the bundle. **Confidence: HIGH** |

### Dev Tooling

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| ESLint | 9.x | Linting | Next.js ships a built-in ESLint config. ESLint 9 flat config is the current standard. **Confidence: HIGH** |
| Prettier | 3.x | Formatting | Standard formatter; pairs with ESLint. **Confidence: HIGH** |
| Vitest | 2.x | Unit tests | Faster than Jest in a Vite/Next.js 15 setup. Test Zod schemas and token transformation logic. **Confidence: HIGH** |

---

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Component library | shadcn/ui | MUI (Material UI) | MUI's theming uses a JS theme object, not CSS variables. Dynamic token injection at runtime is harder and heavier. MUI components look "Material" by default — harder to feel neutral for a moodboard tool. |
| Component library | shadcn/ui | Radix UI only (unstyled) | Would require building all the styling from scratch. shadcn/ui gives styled-but-overridable components for free. |
| Component library | shadcn/ui | Mantine | Good library but theming is CSS-variable-based only since v7. Would work, but shadcn/ui has broader community adoption and better Tailwind synergy. |
| State management | Zustand | Jotai | Both are fine. Zustand's persist middleware is more straightforward for this use case. |
| State management | Zustand | Redux Toolkit | Overkill for a solo personal app. Too much boilerplate for theme store. |
| LLM SDK | Vercel AI SDK | Direct Anthropic/OpenAI SDK | Direct SDKs work but add provider lock-in. Vercel AI SDK's unified interface makes it easy to A/B test Claude vs GPT-4o output. |
| Token export | Style Dictionary | Hand-rolled string template | Hand-rolled CSS variable string export is trivial and fine for CSS-only export. Add Style Dictionary only if you need multi-format output (SCSS, iOS tokens, JSON). If export is CSS vars + JSON only, you may not need Style Dictionary at all — evaluate at build time. |
| Routing/framework | Next.js | Remix | Both work on Vercel. Next.js has more ecosystem momentum for this use case and Vercel AI SDK examples target Next.js. |
| Routing/framework | Next.js | Vite + React Router 7 | No server functions; LLM API key would require a separate serverless function. More setup for less benefit. |
| CSS framework | Tailwind CSS 4 | Tailwind CSS 3 | shadcn/ui v2+ is moving to Tailwind 4 and CSS-first config. Use the current version unless shadcn Tailwind 4 support proves unstable at build time (then pin to shadcn's Tailwind 3 branch). |
| Persistence | Zustand persist (localStorage) | IndexedDB | localStorage is sufficient for theme JSON (a few KB per theme). IndexedDB adds complexity for no benefit at personal-tool scale. |
| Persistence | Zustand persist (localStorage) | Vercel KV / Planetscale | No backend database needed. Single user, offline-first design. Avoid external persistence services — they add auth complexity and cost. |

---

## Critical Architecture Decision: CSS Variable Injection Strategy

This is the core technical challenge of the app. Two approaches exist:

### Option A: Replace `:root` variables directly (Recommended)

Inject generated tokens by dynamically setting `document.documentElement.style.setProperty('--primary', value)` for each token. shadcn/ui reads all its tokens from `:root` CSS variables, so every component updates instantly with no re-render.

**Pros:** Zero re-render cost, works with any shadcn component without modification, offline-safe.
**Cons:** None significant for this use case.
**Confidence: HIGH**

### Option B: CSS-in-JS theme injection

Wrap the app in a theme provider that generates a `<style>` tag with `:root { --primary: ... }` overrides. Same effect as Option A but slightly more React-idiomatic.

**Verdict:** Option A is simpler and has lower runtime overhead. Use `document.documentElement.style.setProperty` in a `useEffect` triggered by theme store changes.

---

## Token Schema Design

The LLM should return a structured object matching this shape. Validate with Zod before applying:

```typescript
// Token categories to generate
interface DesignTheme {
  name: string;
  colors: {
    background: string;      // HSL or hex
    foreground: string;
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    accent: string;
    accentForeground: string;
    muted: string;
    mutedForeground: string;
    card: string;
    cardForeground: string;
    border: string;
    input: string;
    ring: string;
    destructive: string;
  };
  borderRadius: string;      // e.g. "0.5rem"
  fontFamily: {
    sans: string;            // e.g. "Inter, sans-serif"
    mono: string;
  };
  // Motion and shadow are CSS snippets applied via custom properties
  shadow: {
    sm: string;
    md: string;
    lg: string;
  };
}
```

This schema maps directly onto shadcn/ui's existing CSS variable names (`--background`, `--primary`, `--radius`, etc.), minimizing the token-to-variable mapping layer.

**shadcn/ui uses HSL color values** (`hsl(220 14% 96%)` format) in its default CSS variables. The LLM prompt must specify this format or the mapping layer must convert hex/oklch to HSL. Recommendation: prompt for hex, convert to HSL on the client before injection. **Confidence: HIGH**

---

## LLM Prompt Architecture

The theme-generation call is a single structured-output request:

- **System prompt:** "You are a design system expert. Return a JSON object matching this schema: [schema]. Use harmonious, accessible color ratios."
- **User message:** Text prompt + (optionally) base64 image content block
- **Response format:** Zod-validated JSON (use `generateObject` from Vercel AI SDK, not `generateText`)

The Vercel AI SDK's `generateObject` with a Zod schema enforces structured output natively for both Anthropic and OpenAI. This eliminates the need to parse freeform LLM text.

**Confidence: HIGH** — `generateObject` is a first-class Vercel AI SDK primitive.

---

## Installation

```bash
# Scaffold Next.js 15 with TypeScript and Tailwind
npx create-next-app@latest moodboard-studio --typescript --tailwind --eslint --app

# shadcn/ui init (sets up CSS variable layer in globals.css)
npx shadcn@latest init

# Add shadcn components needed for example pages
npx shadcn@latest add button card table badge input textarea dialog
npx shadcn@latest add navigation-menu dropdown-menu avatar skeleton
npx shadcn@latest add chart tabs separator

# Core runtime dependencies
npm install zustand ai @ai-sdk/anthropic @ai-sdk/openai zod react-dropzone

# Export tooling (install only if multi-format export needed)
npm install style-dictionary

# Dev dependencies
npm install -D vitest @vitejs/plugin-react
```

---

## What NOT to Use

| Technology | Reason to Avoid |
|------------|----------------|
| CSS-in-JS (styled-components, Emotion) | Runtime CSS generation conflicts with Tailwind and shadcn/ui's static CSS variable approach. Adding a CSS-in-JS runtime doubles the styling system complexity. |
| React Context for theme state | Causes full component tree re-renders on every theme change. Zustand's store + direct CSS variable injection avoids this entirely. |
| next-themes | Designed for dark/light mode switching, not arbitrary multi-token theme switching. Doesn't map to the full token schema this app needs. Can be added for dark/light *within* a generated theme if wanted later, but don't use it as the theming backbone. |
| Framer Motion | Heavy dependency for motion tokens. Prefer CSS `transition` and `animation` properties driven by CSS variables (`--transition-duration`, `--easing`). Add Framer Motion only if example pages specifically need gesture animations. |
| Prisma / any ORM | No database. Overkill. |
| tRPC | No backend needed. API routes in Next.js are sufficient for the single LLM call endpoint. |
| LangChain | Overkill for a single structured-output LLM call. Vercel AI SDK's `generateObject` is 10x simpler. |

---

## Sources

All findings are from training data (August 2025 cutoff). No live web sources were accessible during this research session.

**Recommended verification steps before project start:**
1. `npm info shadcn version` — confirm current shadcn/ui CLI version and Tailwind 4 compatibility status
2. `npm info ai version` — confirm Vercel AI SDK is on v4.x stable
3. `npm info style-dictionary version` — confirm Style Dictionary v4 is stable release (not RC)
4. Check shadcn/ui changelog at ui.shadcn.com/docs/changelog for any breaking theming changes post-mid-2025
5. Verify Claude model tier naming at docs.anthropic.com (model names change frequently)

| Claim | Confidence | Verification URL |
|-------|------------|-----------------|
| shadcn/ui CSS variable architecture | HIGH | https://ui.shadcn.com/docs/theming |
| Next.js 15 App Router | HIGH | https://nextjs.org/docs |
| Vercel AI SDK `generateObject` | HIGH | https://sdk.vercel.ai/docs/reference/ai-sdk-core/generate-object |
| Style Dictionary v4 + DTCG format | MEDIUM | https://styledictionary.style/ |
| Tailwind CSS 4 + shadcn compatibility | MEDIUM | https://ui.shadcn.com/docs/tailwind-v4 |
| Claude 3.5/3.7 Sonnet multimodal | HIGH | https://docs.anthropic.com/en/docs/about-claude/models |
| Zustand persist middleware | HIGH | https://docs.pmnd.rs/zustand/integrations/persisting-store-data |

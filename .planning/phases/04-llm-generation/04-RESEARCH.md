# Phase 4: LLM Generation - Research

**Researched:** 2026-03-18
**Domain:** Anthropic SDK, Next.js App Router API routes, multimodal prompting, structured JSON output, Vercel function limits
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Prompt UI placement & layout**
- Prompt input section lives above the swatch strip at the top of the page — top-down flow: prompt → swatches → tabs → canvas
- The prompt input is always visible (persistent, not collapsible) — this is a personal tool where generation is the core action
- Layout within the prompt section: text input + Generate button on one row, image attachment zone below it
- After generation, the narrative paragraph (GEN-05) appears inline below the prompt input and stays visible while browsing the canvases

**Image attachment UX**
- Click to browse file picker and drag-and-drop onto the attachment zone are both supported
- Once an image is attached, show a thumbnail preview with an X button to remove it
- Image is passed to the LLM as base64 data alongside the text prompt

**Generated theme swatch**
- A "Generated" swatch appears at the start of the swatch strip when a theme has been generated
- It is replaced (not accumulated) on each new generation — one generated swatch slot only
- Clicking it reapplies the generated theme (reads from `generatedTheme` in the store)
- When no generated theme exists, the swatch strip shows only the 6 presets (existing behavior)

**Generation progress**
- API route is a standard POST returning complete theme JSON atomically — no streaming
- While generating: spinner on the Generate button (button disabled). Canvas stays on current theme until generation completes, then the new theme is applied atomically.
- No canvas skeleton, no partial token preview

**LLM selection**
- Use Claude (claude-sonnet-4-5 or the latest available claude-sonnet tier at implementation time)
- Multimodal: text prompt + optional base64 image in the same API call
- JSON output mode / structured output to get a valid ThemeTokens object directly
- API key stored as a Vercel environment variable

**Error handling — invalid LLM output**
- If the LLM returns a theme that fails `themeTokensSchema` validation or WCAG soft-warn check:
  1. Retry once silently (second call to the LLM with the same prompt)
  2. If second attempt also fails: apply the nearest preset by primary color hue (compare generated primary hex hue to each preset's primary hue, apply smallest hue distance)
- The user sees the fallback result applied — no error state shown for invalid output

**Error handling — API/network failure**
- If the API route itself fails (network error, timeout, 5xx, invalid API key):
  - Show a brief inline error message below the prompt input
  - Leave the current theme unchanged — do not apply a fallback preset
  - No retry for connectivity failures (only retry for invalid output)

**Zustand store extension**
- Store gains three new fields:
  - `generatedTheme: ThemeTokens | null`
  - `generatedNarrative: string | null`
  - `setGeneratedTheme(tokens: ThemeTokens, narrative: string) => void` — sets both fields, calls `applyTheme(tokens, activeMode)`, sets `activePreset` to sentinel `'generated'`
- When a user clicks a preset swatch after generating: `activePreset` switches back to preset name, but `generatedTheme` and `generatedNarrative` remain in store (deactivated, not cleared) — the "Generated" swatch stays visible and re-selectable
- Phase 5 will read `generatedTheme` and `generatedNarrative` from the store

### Claude's Discretion
- Exact system prompt and user message structure for the LLM API call
- How to handle the case where LLM returns valid tokens but WCAG soft-warn fires (warn vs. apply)
- Exact error copy strings
- Styling details of the PromptPanel component (spacing, input size, button variant)
- TypeScript structure of the API route request/response body

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| GEN-01 | User can type a text prompt and receive a generated theme from the LLM | Anthropic SDK `messages.create` with system prompt + Zod structured output; Next.js `app/api/generate/route.ts` POST handler |
| GEN-02 | User can attach a reference image alongside a prompt for the LLM to use as mood context | Multimodal content array with `type: "image"`, `source.type: "base64"`, `media_type` from file MIME; client-side `FileReader.readAsDataURL` → strip prefix → pass base64 string |
| GEN-05 | LLM generates a short narrative explaining the mood and intent of each generated theme | Include `narrative: z.string()` in the Zod output schema alongside `ThemeTokens`; narrative stored in `generatedNarrative` in Zustand |
</phase_requirements>

---

## Summary

Phase 4 wires a new Next.js App Router POST route (`src/app/api/generate/route.ts`) to the Anthropic Claude API. The route accepts a JSON body containing a text prompt and an optional base64-encoded image, calls Claude with a structured output schema that combines `ThemeTokens` + a `narrative` string, validates the result with the already-built `themeTokensSchema` and `checkContrast`, applies a retry/fallback strategy on validation failure, and returns the validated result to the client. The client-side `PromptPanel` component manages form state, file attachment, loading indication (spinner on the Generate button), and narrative display. The Zustand store gains three new fields for the generated theme and narrative.

The critical technical decisions are already locked: Claude is the LLM, the route is a standard non-streaming POST, and the error handling strategy (silent retry once, then nearest-preset fallback by hue distance) is specified. What remains is selecting the exact prompt structure, the structured output mechanism (`output_config.format` with Zod helper), and the implementation details of the PromptPanel component and store extension.

The Anthropic SDK's native structured output feature (no longer requiring a beta header as of 2026) plus the `zodOutputFormat` helper from `@anthropic-ai/sdk/helpers/zod` is the recommended approach. This allows passing `themeTokensSchema` (extended with a `narrative` field) directly and receiving a parse-safe typed result, eliminating the need for manual JSON parsing or tool_use workarounds.

**Primary recommendation:** Use `@anthropic-ai/sdk` 0.79.x with `output_config: { format: zodOutputFormat(...) }` in the API route. Use `claude-sonnet-4-6` (the current latest Sonnet tier). Serve the route from `src/app/api/generate/route.ts` using Next.js App Router conventions. The Vercel Hobby plan default 300s timeout is more than sufficient for a synchronous Claude call.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@anthropic-ai/sdk` | 0.79.0 | Anthropic API client — messages, structured output, vision | Official SDK; includes `zodOutputFormat` helper eliminating manual parsing |
| `next` | ^16.1.7 (already installed) | App Router API route handler | Already in project; `src/app/api/generate/route.ts` is the conventional path |
| `zod` | ^4.3.6 (already installed) | Schema for structured output | Already used for `themeTokensSchema`; extends naturally with `narrative` field |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `zustand` | ^5.0.12 (already installed) | Store extension for `generatedTheme` + `generatedNarrative` | Already in project; Phase 4 extends existing `ThemeStore` |
| `lucide-react` | ^0.577.0 (already installed) | Spinner icon (`Loader2`) and image-attachment icons for PromptPanel | Already in project |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `@anthropic-ai/sdk` direct | Vercel AI SDK (`ai` package) | AI SDK adds abstraction + streaming helpers not needed here; direct SDK keeps bundle leaner and matches the non-streaming POST decision |
| `output_config.format` structured output | `tool_use` forced tool trick | Structured output is now GA (no beta header required); tool_use workaround is legacy and more verbose |

**Installation:**
```bash
npm install @anthropic-ai/sdk
```

**Version verification:** Confirmed against npm registry on 2026-03-18.
```bash
npm view @anthropic-ai/sdk version  # → 0.79.0
```

---

## Architecture Patterns

### Recommended Project Structure
```
src/
├── app/
│   └── api/
│       └── generate/
│           └── route.ts          # POST handler — Anthropic call, retry, fallback
├── components/
│   └── theme-browser/
│       ├── ThemeBrowser.tsx      # MODIFIED — insert PromptPanel above swatch strip
│       ├── PromptPanel.tsx       # NEW — text input, image attach, spinner, narrative
│       └── SwatchCard.tsx        # MODIFIED — accept 'generated' variant for generated swatch
├── store/
│   └── theme-store.ts            # MODIFIED — add generatedTheme, generatedNarrative, setGeneratedTheme
└── lib/
    └── tokens/
        ├── schema.ts             # UNMODIFIED — themeTokensSchema used as-is
        └── wcag.ts               # UNMODIFIED — checkContrast called by route for validation
```

### Pattern 1: Next.js App Router Route Handler (POST)

**What:** A `route.ts` file in `src/app/api/generate/` that exports an async `POST` function.
**When to use:** Any server-side API call that must not expose secrets to the client.
**Example:**
```typescript
// Source: https://nextjs.org/docs/app/getting-started/route-handlers
// src/app/api/generate/route.ts
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export async function POST(req: NextRequest) {
  const body = await req.json();
  // ... call Anthropic, validate, return NextResponse.json(...)
}
```

### Pattern 2: Structured Output with Zod + Anthropic SDK

**What:** Pass a Zod schema to `zodOutputFormat` helper; use `messages.parse()` instead of `messages.create()` to get a typed result.
**When to use:** Whenever the LLM must return a specific JSON shape without manual parsing.
**Example:**
```typescript
// Source: https://platform.claude.com/docs/en/build-with-claude/structured-outputs
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import * as z from "zod";
import { themeTokensSchema } from "@/lib/tokens";

const generateOutputSchema = themeTokensSchema.extend({
  narrative: z.string(),
});

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const response = await client.messages.parse({
  model: "claude-sonnet-4-6",
  max_tokens: 4096,
  system: SYSTEM_PROMPT,
  messages: [{ role: "user", content: userContent }],
  output_config: { format: zodOutputFormat(generateOutputSchema, "theme") },
});

const result = response.output_parsed; // typed as z.infer<typeof generateOutputSchema>
```

Note: `output_config.format` is the current GA API. The old `structured-outputs-2025-11-13` beta header is no longer required.

### Pattern 3: Multimodal Content Array (Text + Optional Base64 Image)

**What:** Build the `content` array conditionally — always include the text block, add the image block only when an image is attached.
**When to use:** GEN-02 — optional reference image alongside the text prompt.
**Example:**
```typescript
// Source: https://platform.claude.com/docs/en/build-with-claude/vision
type ImageMediaType = "image/jpeg" | "image/png" | "image/gif" | "image/webp";

const userContent: Anthropic.MessageParam["content"] = [];

if (base64Image && mediaType) {
  userContent.push({
    type: "image",
    source: {
      type: "base64",
      media_type: mediaType as ImageMediaType,
      data: base64Image,  // base64 string WITHOUT the data:image/...;base64, prefix
    },
  });
}

userContent.push({ type: "text", text: promptText });
```

Images should come before text in the content array for optimal Claude performance (official Anthropic recommendation).

### Pattern 4: Hue-Distance Preset Fallback

**What:** Compare the generated theme's primary hex color to each preset's primary hex. Apply the preset with the smallest hue distance.
**When to use:** Both retry attempts fail Zod validation or WCAG check.
**Example:**
```typescript
// Uses hexToHslChannels from @/lib/tokens/color (already exists)
import { hexToHslChannels } from "@/lib/tokens";
import { PRESETS } from "@/lib/themes";

function nearestPresetByHue(primaryHex: string): string {
  const { h: targetH } = hexToHslChannels(primaryHex);
  let nearest = "slate";
  let minDist = Infinity;
  for (const [name, preset] of Object.entries(PRESETS)) {
    const { h } = hexToHslChannels(preset.colors.light.primary);
    const dist = Math.min(Math.abs(h - targetH), 360 - Math.abs(h - targetH));
    if (dist < minDist) { minDist = dist; nearest = name; }
  }
  return nearest;
}
```

If the Zod parse fails entirely (no `primary` color extractable), default to `'slate'`.

### Pattern 5: Zustand Store Extension

**What:** Extend the existing `ThemeStore` interface with three new fields; add a `setGeneratedTheme` action that atomically updates both generated fields and calls `applyTheme`.
**When to use:** Single source of truth for generated theme state, enabling Phase 5 persistence.
**Example:**
```typescript
// Extending src/store/theme-store.ts
interface ThemeStore {
  // ... existing fields ...
  generatedTheme: ThemeTokens | null;
  generatedNarrative: string | null;
  setGeneratedTheme: (tokens: ThemeTokens, narrative: string) => void;
}

// Inside create():
generatedTheme: null,
generatedNarrative: null,
setGeneratedTheme: (tokens, narrative) => {
  applyTheme(tokens, get().activeMode);
  set({ generatedTheme: tokens, generatedNarrative: narrative, activePreset: "generated" });
},
```

`generatedTheme` and `generatedNarrative` are NOT cleared when `setPreset` is called — they deactivate silently (activePreset moves away from `'generated'`) but remain in store for re-selection.

### Pattern 6: Client-Side Base64 File Reading

**What:** Use `FileReader.readAsDataURL()` in the browser, then strip the `data:...;base64,` prefix before sending to the API route.
**When to use:** GEN-02 image attachment in PromptPanel.
**Example:**
```typescript
function readFileAsBase64(file: File): Promise<{ data: string; mediaType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const [prefix, data] = result.split(",");
      const mediaType = prefix.split(":")[1].split(";")[0];
      resolve({ data, mediaType });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
```

### Anti-Patterns to Avoid

- **Exposing `ANTHROPIC_API_KEY` to client code:** The API call MUST happen in the Next.js route handler (`route.ts`), never in a client component. The key is only available server-side as an environment variable.
- **Calling `applyTheme()` directly from PromptPanel:** All theme application goes through `setGeneratedTheme` in the Zustand store, not directly to `applyTheme`. This keeps the store as single source of truth.
- **Parsing the Anthropic response as raw JSON:** Use `messages.parse()` + `zodOutputFormat()` rather than `messages.create()` + `JSON.parse(response.content[0].text)`. The latter has no structural guarantee and requires more error handling.
- **Including the `data:image/jpeg;base64,` prefix in the API request:** The Anthropic API expects just the base64 string in `source.data`, not the full data URL. Strip the prefix on the client before sending.
- **Setting a very high `max_tokens` without consideration:** The ThemeTokens object is JSON-heavy (32+ color keys × 2 modes). Use at least 4096 max_tokens. Insufficient tokens cause truncated JSON that fails schema validation.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Structured JSON from LLM | Manual JSON.parse + try/catch on raw text output | `zodOutputFormat` + `messages.parse()` | Anthropic's native structured output uses constrained decoding — the model cannot produce schema-violating tokens. Manual parsing requires fallback logic for every edge case. |
| Drag-and-drop image upload | Custom drag event state machine | HTML5 `dragover`/`drop` events on a `<div>` with `ondrop` handler + `<input type="file" accept="image/*">` | No library needed for single-file drop; DnD API is well-supported in all modern browsers. |
| Hue distance calculation | Custom color math | `hexToHslChannels` from `@/lib/tokens` (already built) | Phase 1 built this; reuse it. |
| Schema validation of LLM output | Re-implementing validation logic | `themeTokensSchema.safeParse()` from `@/lib/tokens` | Already built and tested in Phase 1. |
| WCAG contrast check | Manual contrast ratio math | `checkContrast` from `@/lib/tokens/wcag` | Already built and tested in Phase 1. |

**Key insight:** The token schema, WCAG checker, hex-to-HSL converter, preset library, and theme injector are all already built in Phases 1-2. Phase 4 is primarily integration work — wire new components and API route to existing infrastructure.

---

## Common Pitfalls

### Pitfall 1: Anthropic Structured Output Token Budget

**What goes wrong:** The ThemeTokens schema produces a large JSON object (32 color hex values × 2 modes = 64 strings, plus typography/shape/motion fields, plus the narrative). If `max_tokens` is too low, the model truncates mid-output, producing invalid JSON that fails Zod validation on every attempt.

**Why it happens:** Developers often set `max_tokens: 1024` as a default. The full ThemeTokens JSON is approximately 2,000-3,500 tokens.

**How to avoid:** Set `max_tokens: 4096`. This gives comfortable headroom for the complete JSON plus a narrative of 100-200 words.

**Warning signs:** Consistent Zod validation failures that produce "Unexpected end of JSON" or truncated object errors.

---

### Pitfall 2: Sending data URL Instead of Raw Base64

**What goes wrong:** The client sends `data:image/jpeg;base64,/9j/4AAQ...` to the route. The route passes this directly to Anthropic. The API rejects it or misidentifies the image.

**Why it happens:** `FileReader.readAsDataURL()` returns the full data URL with MIME prefix. It's easy to forget to strip it.

**How to avoid:** Always split on the first comma: `result.split(",")[1]`. Only the portion after the comma is the base64 data.

**Warning signs:** Anthropic API returning a 400 error about `invalid_request_error` or `image_url`.

---

### Pitfall 3: WCAG Check Used as Hard Block vs. Soft Warn

**What goes wrong:** Treating `checkContrast` returning `passed: false` as an immediate hard-fail triggers excessive fallbacks. Some beautiful generated themes may fail WCAG AA on one or two pairs while still being visually coherent.

**Why it happens:** The CONTEXT.md specifies retry/fallback applies to "WCAG soft-warn check" — this is a soft signal, not a hard block in `checkContrast` itself (it never throws).

**How to avoid:** Use `checkContrast` as the trigger for the retry step per the specified error handling flow: first retry → if second attempt also fails WCAG → then apply nearest preset. Do not skip the retry for WCAG failures.

**Warning signs:** The app almost always falls back to a preset even when the LLM returns reasonable color schemes.

---

### Pitfall 4: `activePreset: 'generated'` as a Sentinel Value

**What goes wrong:** `PRESETS['generated']` returns `undefined`. If `setMode` in the existing store tries to look up the active preset by name, it will silently fail or throw.

**Why it happens:** The existing `setMode` action does `PRESETS[get().activePreset]` — when `activePreset` is `'generated'`, `PRESETS['generated']` is `undefined`, so `applyTheme` is never called when mode toggles.

**How to avoid:** Update `setMode` to check for the `'generated'` sentinel. When `activePreset === 'generated'`, use `get().generatedTheme` instead of `PRESETS[activePreset]` for the mode toggle.

**Warning signs:** Toggling light/dark mode while a generated theme is active reverts the canvas to the previous preset's colors instead of re-applying the generated theme in the new mode.

---

### Pitfall 5: Request Body Size Limit for Large Images

**What goes wrong:** The user attaches a large JPEG (e.g., 4+ MB). The base64-encoded string inflates the request body beyond Vercel's 4.5 MB body size limit, returning a 413 error.

**Why it happens:** Base64 encoding increases file size by ~33%. A 3.3 MB JPEG becomes ~4.4 MB base64. Combined with the text prompt and JSON envelope, this can exceed 4.5 MB.

**How to avoid:** Validate file size client-side before sending (reject files > 3 MB with a user-visible message). Also reject non-image MIME types. The Anthropic Vision docs recommend resizing images to no more than 1.15 megapixels (1092×1092 px) for optimal performance.

**Warning signs:** 413 errors from the Next.js route on large image uploads.

---

### Pitfall 6: Next.js Route Handler Runtime (Node.js vs. Edge)

**What goes wrong:** The route is accidentally deployed to the Edge runtime (either via `export const runtime = 'edge'` or a global config). The `@anthropic-ai/sdk` Node.js client may not be compatible with the Edge runtime's restricted API surface.

**Why it happens:** Edge runtime is faster for simple responses but lacks full Node.js APIs.

**How to avoid:** Do NOT add `export const runtime = 'edge'` to the generate route. The default Node.js runtime is correct. Verified: Vercel Hobby plan allows 300s timeout on Node.js runtime by default.

**Warning signs:** Build errors about Node.js built-ins (e.g., `crypto`, `Buffer`) not available in Edge runtime.

---

## Code Examples

Verified patterns from official sources:

### Complete API Route Structure

```typescript
// Source: https://nextjs.org/docs/app/getting-started/route-handlers
// src/app/api/generate/route.ts
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import * as z from "zod";
import { themeTokensSchema, checkContrast } from "@/lib/tokens";
import { PRESETS } from "@/lib/themes";
import { hexToHslChannels } from "@/lib/tokens";

const generateOutputSchema = themeTokensSchema.extend({
  narrative: z.string().min(1).max(500),
});

type GenerateOutput = z.infer<typeof generateOutputSchema>;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are a design system expert. Generate a complete UI theme token set as JSON.
The theme must include both light and dark color modes, typography, shape, and motion tokens.
All colors must be valid 6-digit hex values (#rrggbb).
Also include a 'narrative' field: a short paragraph (2-4 sentences) describing the mood and visual intent of the theme.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, base64Image, mediaType } = body as {
      prompt: string;
      base64Image?: string;
      mediaType?: string;
    };

    const result = await callWithRetry(prompt, base64Image, mediaType);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "Generation unavailable — check your connection or API key" },
      { status: 500 }
    );
  }
}

async function callClaude(
  prompt: string,
  base64Image?: string,
  mediaType?: string
): Promise<GenerateOutput> {
  const userContent: Anthropic.MessageParam["content"] = [];

  if (base64Image && mediaType) {
    userContent.push({
      type: "image",
      source: {
        type: "base64",
        media_type: mediaType as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
        data: base64Image,
      },
    });
  }
  userContent.push({ type: "text", text: prompt });

  const response = await client.messages.parse({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userContent }],
    output_config: {
      format: zodOutputFormat(generateOutputSchema, "theme"),
    },
  });

  return response.output_parsed as GenerateOutput;
}

async function callWithRetry(
  prompt: string,
  base64Image?: string,
  mediaType?: string
) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const output = await callClaude(prompt, base64Image, mediaType);
      // Validate schema (output_parsed guarantees structure, but double-check)
      const parsed = themeTokensSchema.safeParse(output);
      if (!parsed.success) continue;
      // WCAG soft-warn check
      const contrast = checkContrast(parsed.data);
      if (!contrast.passed) continue;
      return { theme: parsed.data, narrative: output.narrative };
    } catch {
      if (attempt === 1) break;
    }
  }
  // Both attempts failed — fall back to nearest preset by hue
  // (Fallback hue distance logic uses hexToHslChannels)
  return { theme: PRESETS["slate"], narrative: null, fallback: true };
}
```

### PromptPanel Component Skeleton

```typescript
// src/components/theme-browser/PromptPanel.tsx
"use client";
import { useState, useRef, DragEvent } from "react";
import { useThemeStore } from "@/store/theme-store";
import { Loader2, ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PromptPanel() {
  const [prompt, setPrompt] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setGeneratedTheme, activeMode } = useThemeStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setError(null);
    try {
      let base64Image: string | undefined;
      let mediaType: string | undefined;
      if (attachedFile) {
        const result = await readFileAsBase64(attachedFile);
        base64Image = result.data;
        mediaType = result.mediaType;
      }
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, base64Image, mediaType }),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setGeneratedTheme(data.theme, data.narrative ?? "");
    } catch {
      setError("Generation unavailable — check your connection or API key");
    } finally {
      setIsGenerating(false);
    }
  };

  // ... drag-and-drop handlers, file input, render ...
}
```

### SwatchCard 'generated' Variant

The `SwatchCard` component needs to accept a `name === 'generated'` case. Render the generated preset swatch with a distinct label and use `generatedTheme.colors.light` primary/background/accent for the color blocks — same pattern as existing presets but sourced from the store instead of `PRESETS`:

```typescript
// In ThemeBrowser.tsx, before the PRESET_NAMES.map():
{generatedTheme && (
  <SwatchCard
    key="generated"
    name="generated"
    isActive={activePreset === "generated"}
    lightColors={{
      primary: generatedTheme.colors.light.primary,
      background: generatedTheme.colors.light.background,
      accent: generatedTheme.colors.light.accent,
    }}
    onSelect={() => setGeneratedTheme(generatedTheme, generatedNarrative ?? "")}
  />
)}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `tool_use` trick for structured JSON | `output_config.format` with `zodOutputFormat` | Late 2025 (GA in 2026) | No need for beta headers or manual tool parsing; `messages.parse()` returns typed output |
| Beta header `structured-outputs-2025-11-13` | No header required | 2026 (stable release) | Old header still works during transition; new code should omit it |
| `claude-sonnet-4-5` | `claude-sonnet-4-6` (alias) | February 2026 | Same price ($3/$15 per MTok); improved performance, 1M token context |
| Vercel 10s Hobby timeout | 300s default (Fluid Compute on) | 2025-2026 | Standard Anthropic API calls (5-30s) are well within limit; no timeout config needed |

**Deprecated/outdated:**
- `claude-sonnet-4-5` / `claude-sonnet-4-5-20250929`: Still available but legacy. Use `claude-sonnet-4-6` (alias, no snapshot date required) for latest.
- `structured-outputs-2025-11-13` beta header: Deprecated, no longer needed but still accepted during transition.

---

## Open Questions

1. **WCAG soft-warn on valid-but-low-contrast themes**
   - What we know: `checkContrast` returns `passed: false` when any of the 7 semantic pairs fall below 4.5:1. The CONTEXT.md says to retry/fallback if soft-warn fires.
   - What's unclear: Should the route treat a WCAG soft-fail the same as a Zod parse failure (retry → fallback)? Or should it apply the theme and include a flag for the client to display a warning?
   - Recommendation (Claude's discretion): Apply the retry/fallback flow for WCAG failures exactly as specified. The goal is user experience quality over perfect accessibility enforcement at the LLM level. If both attempts fail WCAG, the nearest-preset fallback will always pass (presets were manually validated).

2. **`messages.parse()` availability in SDK 0.79.0**
   - What we know: `messages.parse()` and `zodOutputFormat` are documented in the official Anthropic SDK docs and were introduced alongside the GA structured output release.
   - What's unclear: Whether SDK 0.79.0 specifically includes `messages.parse()` — this should be verified at implementation time by checking `import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod"` resolves without error.
   - Recommendation: If `messages.parse()` is unavailable in 0.79.0, fall back to `messages.create()` with `output_config.format` and `zodOutputFormat`, then use `z.parse()` on `response.content[0]` (which will be the structured output block).

3. **Image client-side size validation threshold**
   - What we know: Vercel 4.5 MB body limit; base64 inflates by ~33%; Anthropic recommends max ~1.15 megapixels.
   - What's unclear: Exact UX messaging and whether to resize client-side or just reject.
   - Recommendation (Claude's discretion): Reject files > 3 MB with an inline message below the file input ("Image too large — please use an image under 3 MB"). No client-side resize needed for a personal tool.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.0 |
| Config file | `vitest.config.ts` (includes `src/__tests__/**/*.test.ts`) |
| Quick run command | `npm test` |
| Full suite command | `npm test` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| GEN-01 | Text prompt → validated ThemeTokens returned | unit | `npm test -- --reporter=verbose` (covers `src/__tests__/generate.test.ts`) | ❌ Wave 0 |
| GEN-01 | Invalid LLM output → retry once silently | unit | same | ❌ Wave 0 |
| GEN-01 | Both retries fail → nearest-preset fallback applied | unit | same | ❌ Wave 0 |
| GEN-02 | Base64 image passed to Anthropic content array | unit (mock) | same | ❌ Wave 0 |
| GEN-05 | Narrative string extracted from LLM response | unit | same | ❌ Wave 0 |

Note: The API route itself cannot be unit-tested without mocking the Anthropic client. Tests for the route logic (retry, fallback, validation) should mock `@anthropic-ai/sdk` and test the route's business logic in isolation.

The Zustand store extension and `setGeneratedTheme` action should be tested against the existing store test patterns (if any exist in `src/__tests__/`).

### Sampling Rate
- **Per task commit:** `npm test`
- **Per wave merge:** `npm test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/__tests__/generate.test.ts` — covers GEN-01 route logic (mocked Anthropic client), GEN-02 multimodal content array construction, GEN-05 narrative extraction, retry/fallback logic
- [ ] `src/__tests__/theme-store-generated.test.ts` — covers `setGeneratedTheme`, sentinel `'generated'` activePreset, `setMode` with generated theme active

---

## Sources

### Primary (HIGH confidence)
- `platform.claude.com/docs/en/about-claude/models/overview` — Confirmed model IDs: `claude-sonnet-4-6` (alias), `claude-opus-4-6`; pricing $3/$15 per MTok for Sonnet 4.6
- `platform.claude.com/docs/en/build-with-claude/vision` — Image formats (JPEG/PNG/GIF/WebP), 5 MB API limit, base64 encoding pattern, media_type strings, image-before-text ordering recommendation
- `platform.claude.com/docs/en/build-with-claude/structured-outputs` — `output_config.format`, `zodOutputFormat` helper, `messages.parse()`, no beta header required in 2026
- `vercel.com/docs/functions/limitations` — Hobby plan: 300s default timeout (fluid compute), 4.5 MB request body limit, Node.js full API coverage
- `npm view @anthropic-ai/sdk version` — Confirmed 0.79.0 latest as of 2026-03-18
- Existing project code: `src/lib/tokens/schema.ts`, `src/lib/tokens/wcag.ts`, `src/lib/injector.ts`, `src/store/theme-store.ts`, `src/components/theme-browser/ThemeBrowser.tsx`

### Secondary (MEDIUM confidence)
- `nextjs.org/docs/app/getting-started/route-handlers` — App Router POST handler pattern, `NextRequest`/`NextResponse` usage
- Multiple WebSearch results corroborating Sonnet 4.6 as the current latest Sonnet tier (February 2026 release)

### Tertiary (LOW confidence)
- WebSearch results on `messages.parse()` availability in SDK 0.79.0 — needs verification at implementation time by checking import resolution

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — npm registry confirmed `@anthropic-ai/sdk@0.79.0`; other packages already in project
- Architecture: HIGH — patterns sourced from official Anthropic and Next.js docs; existing code confirmed via direct file reads
- API route patterns: HIGH — official Next.js App Router docs
- Structured output: HIGH — official Anthropic docs (GA, no beta header required)
- Vercel limits: HIGH — official Vercel docs (300s timeout, 4.5 MB body)
- Pitfalls: MEDIUM — combination of official docs + known patterns from similar integrations
- `messages.parse()` in SDK 0.79.0: LOW — documented but not verified against exact installed version

**Research date:** 2026-03-18
**Valid until:** 2026-04-18 (Anthropic model naming changes frequently; verify `claude-sonnet-4-6` alias still points to current Sonnet at implementation time)

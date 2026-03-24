export const maxDuration = 60;

import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import * as z from "zod";
import { themeTokensSchema, checkContrast, hexToHslChannels } from "@/lib/tokens";
import { PRESETS } from "@/lib/themes";

const generateOutputSchema = themeTokensSchema.extend({
  narrative: z.string().min(1).max(500),
});

type GenerateOutput = z.infer<typeof generateOutputSchema>;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are a design system expert. Generate a complete UI theme token set as JSON.
The theme must include both light and dark color modes, typography, shape, and motion tokens.
All colors must be valid 6-digit hex values (#rrggbb).
Include a 'narrative' field: a short paragraph (2-4 sentences) describing the mood and visual intent of the theme.

TYPOGRAPHY — this is critical: choose Google Fonts that authentically match the mood, aesthetic, or visual feel of the prompt or reference image. Do not default to Inter or generic fonts. Pick fonts with genuine character that reinforce the theme.

fontFamilySans must be a CSS font-family string using one of these Google Fonts (chosen to match the mood):
- Elegant/Editorial: "Cormorant Garamond, serif" | "Playfair Display, serif" | "EB Garamond, serif" | "Lora, serif"
- Modern/Geometric: "Space Grotesk, sans-serif" | "DM Sans, sans-serif" | "Outfit, sans-serif" | "Plus Jakarta Sans, sans-serif"
- Bold/Display: "Syne, sans-serif" | "Oswald, sans-serif" | "Barlow Condensed, sans-serif" | "Big Shoulders Display, sans-serif"
- Warm/Humanist: "Nunito, sans-serif" | "Raleway, sans-serif" | "Jost, sans-serif" | "Mulish, sans-serif"
- Futuristic/Tech: "Exo 2, sans-serif" | "Rajdhani, sans-serif" | "Orbitron, sans-serif" | "Audiowide, sans-serif"
- Playful/Soft: "Quicksand, sans-serif" | "Comfortaa, sans-serif" | "Fredoka, sans-serif"
- Dark/Moody: "Crimson Pro, serif" | "Libre Baskerville, serif" | "Spectral, serif"

fontFamilyMono should also match the vibe — choose from:
- "JetBrains Mono, monospace" | "Fira Code, monospace" | "Space Mono, monospace" | "Inconsolata, monospace" | "Source Code Pro, monospace" | "Roboto Mono, monospace"

Shape: density must be one of "compact", "default", or "relaxed".
Motion: durationFast/durationBase/durationSlow as CSS time values (e.g., "150ms"). easingDefault/easingEnter/easingExit as CSS easing strings.`;

// claude-sonnet-4-6 pricing: $3/M input, $15/M output
const COST_PER_INPUT_TOKEN = 3 / 1_000_000;
const COST_PER_OUTPUT_TOKEN = 15 / 1_000_000;

interface CallResult {
  output: GenerateOutput;
  inputTokens: number;
  outputTokens: number;
}

async function callClaude(
  promptText: string,
  base64Image?: string,
  mediaType?: string
): Promise<CallResult> {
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

  userContent.push({ type: "text", text: promptText });

  const response = await client.messages.parse({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userContent }],
    output_config: {
      format: zodOutputFormat(generateOutputSchema),
    },
  });

  console.log("[generate] usage:", response.usage);
  return {
    output: response.parsed_output as GenerateOutput,
    inputTokens: response.usage?.input_tokens ?? 0,
    outputTokens: response.usage?.output_tokens ?? 0,
  };
}

// hexToHslChannels returns "H S% L%" string — parse hue component
function parseHue(hslString: string): number {
  return parseFloat(hslString.split(" ")[0]);
}

function nearestPresetByHue(primaryHex: string): string {
  try {
    const targetH = parseHue(hexToHslChannels(primaryHex));
    let nearest = "slate";
    let minDist = Infinity;
    for (const [name, preset] of Object.entries(PRESETS)) {
      const h = parseHue(hexToHslChannels(preset.colors.light.primary));
      const dist = Math.min(Math.abs(h - targetH), 360 - Math.abs(h - targetH));
      if (dist < minDist) { minDist = dist; nearest = name; }
    }
    return nearest;
  } catch {
    return "slate";
  }
}

async function callWithRetry(prompt: string, base64Image?: string, mediaType?: string) {
  let lastPrimary: string | undefined;
  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { output, inputTokens, outputTokens } = await callClaude(prompt, base64Image, mediaType);
      totalInputTokens += inputTokens;
      totalOutputTokens += outputTokens;
      const parsed = themeTokensSchema.safeParse(output);
      if (!parsed.success) {
        lastPrimary = undefined;
        continue;
      }
      lastPrimary = parsed.data.colors.light.primary;
      const contrast = checkContrast(parsed.data);
      if (!contrast.passed) continue;
      const costUsd = totalInputTokens * COST_PER_INPUT_TOKEN + totalOutputTokens * COST_PER_OUTPUT_TOKEN;
      console.log("[generate] costUsd:", costUsd, "tokens:", totalInputTokens, totalOutputTokens);
      return { theme: parsed.data, narrative: output.narrative, costUsd };
    } catch {
      if (attempt === 1) break;
    }
  }
  const fallbackName = nearestPresetByHue(lastPrimary ?? "#6366f1");
  const costUsd = totalInputTokens > 0
    ? totalInputTokens * COST_PER_INPUT_TOKEN + totalOutputTokens * COST_PER_OUTPUT_TOKEN
    : null;
  console.log("[generate] fallback costUsd:", costUsd, "tokens:", totalInputTokens, totalOutputTokens);
  return { theme: PRESETS[fallbackName], narrative: null, fallback: true, costUsd };
}

// Exported for testing purposes only
export { callWithRetry as callWithRetryForTest };

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, base64Image, mediaType } = body as {
      prompt?: string;
      base64Image?: string;
      mediaType?: string;
    };
    if (!prompt?.trim() && !base64Image) {
      return NextResponse.json({ error: "A prompt or image is required" }, { status: 400 });
    }
    const effectivePrompt = prompt?.trim() || "Generate a theme based on the mood and colors in this image.";
    const result = await callWithRetry(effectivePrompt, base64Image, mediaType);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Generation unavailable — check your connection or API key" },
      { status: 500 }
    );
  }
}

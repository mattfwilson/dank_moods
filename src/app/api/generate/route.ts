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
Typography: fontFamilySans and fontFamilyMono should be CSS font-family strings (e.g., "Inter, sans-serif").
Shape: density must be one of "compact", "default", or "relaxed".
Motion: durationFast/durationBase/durationSlow as CSS time values (e.g., "150ms"). easingDefault/easingEnter/easingExit as CSS easing strings.`;

async function callClaude(
  promptText: string,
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

  return response.parsed_output as GenerateOutput;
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
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const output = await callClaude(prompt, base64Image, mediaType);
      const parsed = themeTokensSchema.safeParse(output);
      if (!parsed.success) {
        lastPrimary = undefined;
        continue;
      }
      lastPrimary = parsed.data.colors.light.primary;
      const contrast = checkContrast(parsed.data);
      if (!contrast.passed) continue;
      return { theme: parsed.data, narrative: output.narrative };
    } catch {
      if (attempt === 1) break;
    }
  }
  const fallbackName = nearestPresetByHue(lastPrimary ?? "#6366f1");
  return { theme: PRESETS[fallbackName], narrative: null, fallback: true };
}

// Exported for testing purposes only
export { callWithRetry as callWithRetryForTest };

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, base64Image, mediaType } = body as {
      prompt: string;
      base64Image?: string;
      mediaType?: string;
    };
    if (!prompt?.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }
    const result = await callWithRetry(prompt, base64Image, mediaType);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Generation unavailable — check your connection or API key" },
      { status: 500 }
    );
  }
}

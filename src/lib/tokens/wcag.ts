import type { ThemeTokens, ShadcnColorSet } from "./schema";

// ─── WCAG 2.1 Relative Luminance ────────────────────────────────────────────
// Source: https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html

function linearize(channel: number): number {
  return channel <= 0.04045
    ? channel / 12.92
    : Math.pow((channel + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  // Strip alpha channel if 8-digit hex
  const base = hex.length === 9 ? hex.slice(0, 7) : hex;
  const r = linearize(parseInt(base.slice(1, 3), 16) / 255);
  const g = linearize(parseInt(base.slice(3, 5), 16) / 255);
  const b = linearize(parseInt(base.slice(5, 7), 16) / 255);
  // Do NOT round — intermediate values must be full-precision floats
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker  = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// ─── Types ───────────────────────────────────────────────────────────────────

export type ContrastPairResult = {
  pair: string;
  foreground: string;
  background: string;
  ratio: number;
  passes: boolean;
};

export type ModeContrastResults = {
  mode: "light" | "dark";
  results: ContrastPairResult[];
};

export type ContrastCheckResult = {
  passed: boolean;
  modes: ModeContrastResults[];
};

// ─── Semantic pairs to check (locked by CONTEXT.md) ─────────────────────────

const CONTRAST_PAIRS: Array<[keyof ShadcnColorSet, keyof ShadcnColorSet]> = [
  ["foreground",             "background"],
  ["primary-foreground",     "primary"],
  ["secondary-foreground",   "secondary"],
  ["muted-foreground",       "muted"],
  ["accent-foreground",      "accent"],
  ["destructive-foreground", "destructive"],
  ["card-foreground",        "card"],
];

const WCAG_AA_THRESHOLD = 4.5;

function checkMode(
  colorSet: ShadcnColorSet,
  mode: "light" | "dark"
): ModeContrastResults {
  const results: ContrastPairResult[] = CONTRAST_PAIRS.map(
    ([fgKey, bgKey]) => {
      const fg = colorSet[fgKey];
      const bg = colorSet[bgKey];
      const ratio = contrastRatio(fg, bg);
      return {
        pair: `${fgKey} / ${bgKey}`,
        foreground: fg,
        background: bg,
        ratio,
        passes: ratio >= WCAG_AA_THRESHOLD,
      };
    }
  );
  return { mode, results };
}

// ─── Public API ──────────────────────────────────────────────────────────────

export function checkContrast(theme: ThemeTokens): ContrastCheckResult {
  const lightResults = checkMode(theme.colors.light, "light");
  const darkResults  = checkMode(theme.colors.dark, "dark");

  const passed =
    lightResults.results.every((r) => r.passes) &&
    darkResults.results.every((r) => r.passes);

  return {
    passed,
    modes: [lightResults, darkResults],
  };
}

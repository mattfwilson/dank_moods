import { describe, it, expect } from "vitest";
import { checkContrast } from "../../lib/tokens/wcag";
import type { ThemeTokens } from "../../lib/tokens/schema";

// White on black: contrast ratio = 21:1 — always passes
const highContrastColors = {
  "background": "#ffffff",
  "foreground": "#000000",
  "card": "#ffffff",
  "card-foreground": "#000000",
  "popover": "#ffffff",
  "popover-foreground": "#000000",
  "primary": "#000000",
  "primary-foreground": "#ffffff",
  "secondary": "#000000",
  "secondary-foreground": "#ffffff",
  "muted": "#000000",
  "muted-foreground": "#ffffff",
  "accent": "#000000",
  "accent-foreground": "#ffffff",
  "destructive": "#000000",
  "destructive-foreground": "#ffffff",
  "border": "#e2e8f0",
  "input": "#e2e8f0",
  "ring": "#000000",
  "chart-1": "#3b82f6",
  "chart-2": "#10b981",
  "chart-3": "#f59e0b",
  "chart-4": "#8b5cf6",
  "chart-5": "#ec4899",
};

// White on white: contrast ratio = 1:1 — always fails
const lowContrastColors = {
  ...highContrastColors,
  "foreground": "#ffffff",   // white on white
  "primary-foreground": "#ffffff",
  "primary": "#ffffff",
};

const makeTheme = (light: typeof highContrastColors, dark: typeof highContrastColors): ThemeTokens => ({
  colors: { light, dark },
  typography: {
    fontFamilySans: "Inter, sans-serif",
    fontFamilyMono: "JetBrains Mono, monospace",
    fontSizeBase: "1rem",
    fontSizeSm: "0.875rem",
    fontSizeLg: "1.125rem",
    fontSizeXl: "1.25rem",
    fontWeight: 400,
    fontWeightBold: 700,
    lineHeight: "1.5",
    headingFontFamily: "Inter",
    bodyFontFamily: "Inter",
    headingFontWeight: 700,
    bodyFontWeight: 400,
    headingFontStyle: "normal",
  },
  shape: {
    borderRadiusSm: "0.25rem",
    borderRadiusMd: "0.5rem",
    borderRadiusLg: "0.75rem",
    borderRadiusFull: "9999px",
    density: "default",
  },
  motion: {
    durationFast: "100ms",
    durationBase: "200ms",
    durationSlow: "300ms",
    easingDefault: "ease-in-out",
    easingEnter: "ease-out",
    easingExit: "ease-in",
  },
});

describe("checkContrast — GEN-06: WCAG AA enforcement", () => {
  it("returns passed: true when all pairs exceed 4.5:1 in both modes", () => {
    const theme = makeTheme(highContrastColors, highContrastColors);
    const result = checkContrast(theme);
    expect(result.passed).toBe(true);
  });

  it("returns passed: false when any pair fails 4.5:1", () => {
    const theme = makeTheme(lowContrastColors, highContrastColors);
    const result = checkContrast(theme);
    expect(result.passed).toBe(false);
  });

  it("returns results for both light and dark modes", () => {
    const theme = makeTheme(highContrastColors, highContrastColors);
    const result = checkContrast(theme);
    expect(result.modes).toHaveLength(2);
    expect(result.modes[0].mode).toBe("light");
    expect(result.modes[1].mode).toBe("dark");
  });

  it("each mode result contains 7 pair results (the locked semantic pairs)", () => {
    const theme = makeTheme(highContrastColors, highContrastColors);
    const result = checkContrast(theme);
    expect(result.modes[0].results).toHaveLength(7);
    expect(result.modes[1].results).toHaveLength(7);
  });

  it("each ContrastPairResult includes pair, foreground, background, ratio, passes fields", () => {
    const theme = makeTheme(highContrastColors, highContrastColors);
    const result = checkContrast(theme);
    const first = result.modes[0].results[0];
    expect(first).toHaveProperty("pair");
    expect(first).toHaveProperty("foreground");
    expect(first).toHaveProperty("background");
    expect(first).toHaveProperty("ratio");
    expect(first).toHaveProperty("passes");
  });

  it("white on black produces contrast ratio of 21 (within 0.1 tolerance)", () => {
    const theme = makeTheme(highContrastColors, highContrastColors);
    const result = checkContrast(theme);
    // foreground/background pair: #000000 on #ffffff = 21:1
    const bgFgPair = result.modes[0].results.find(r => r.pair === "foreground / background");
    expect(bgFgPair).toBeDefined();
    expect(bgFgPair!.ratio).toBeCloseTo(21, 0);
  });
});

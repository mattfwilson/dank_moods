import { describe, it, expect } from "vitest";
import { themeTokensSchema } from "../../lib/tokens/schema";

const validColorSet = {
  "background": "#ffffff",
  "foreground": "#0f172a",
  "card": "#ffffff",
  "card-foreground": "#0f172a",
  "popover": "#ffffff",
  "popover-foreground": "#0f172a",
  "primary": "#1d4ed8",
  "primary-foreground": "#ffffff",
  "secondary": "#f1f5f9",
  "secondary-foreground": "#0f172a",
  "muted": "#f1f5f9",
  "muted-foreground": "#64748b",
  "accent": "#f1f5f9",
  "accent-foreground": "#0f172a",
  "destructive": "#dc2626",
  "destructive-foreground": "#ffffff",
  "border": "#e2e8f0",
  "input": "#e2e8f0",
  "ring": "#1d4ed8",
  "chart-1": "#3b82f6",
  "chart-2": "#10b981",
  "chart-3": "#f59e0b",
  "chart-4": "#8b5cf6",
  "chart-5": "#ec4899",
  "sidebar": "#f1f5f9",
  "sidebar-foreground": "#0f172a",
  "sidebar-primary": "#1d4ed8",
  "sidebar-primary-foreground": "#ffffff",
  "sidebar-accent": "#e2e8f0",
  "sidebar-accent-foreground": "#0f172a",
  "sidebar-border": "#e2e8f0",
  "sidebar-ring": "#1d4ed8",
};

const validTheme = {
  colors: { light: validColorSet, dark: { ...validColorSet, "background": "#0f172a", "foreground": "#f8fafc" } },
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
};

describe("themeTokensSchema — TOK-01: color palette", () => {
  it("accepts a complete 24-token light+dark color set", () => {
    const result = themeTokensSchema.safeParse(validTheme);
    expect(result.success).toBe(true);
  });

  it("rejects shorthand hex #rgb (only #rrggbb and #rrggbbaa are valid)", () => {
    const bad = { ...validTheme, colors: { light: { ...validColorSet, "background": "#fff" }, dark: validColorSet } };
    const result = themeTokensSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects an object missing a required color key (e.g. 'ring')", () => {
    const incomplete = { ...validColorSet };
    delete (incomplete as any)["ring"];
    const bad = { ...validTheme, colors: { light: incomplete, dark: validColorSet } };
    const result = themeTokensSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("accepts 8-digit hex #rrggbbaa", () => {
    const withAlpha = { ...validTheme, colors: { light: { ...validColorSet, "ring": "#1d4ed880" }, dark: validColorSet } };
    const result = themeTokensSchema.safeParse(withAlpha);
    expect(result.success).toBe(true);
  });
});

describe("themeTokensSchema — TOK-02: typography tokens", () => {
  it("accepts valid typography values", () => {
    const result = themeTokensSchema.safeParse(validTheme);
    expect(result.success).toBe(true);
  });

  it("rejects fontWeight below 100", () => {
    const bad = { ...validTheme, typography: { ...validTheme.typography, fontWeight: 50 } };
    const result = themeTokensSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects fontWeight above 900", () => {
    const bad = { ...validTheme, typography: { ...validTheme.typography, fontWeight: 950 } };
    const result = themeTokensSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });
});

describe("themeTokensSchema — TOK-03: shape tokens", () => {
  it("accepts valid shape tokens with density 'compact'", () => {
    const compact = { ...validTheme, shape: { ...validTheme.shape, density: "compact" } };
    const result = themeTokensSchema.safeParse(compact);
    expect(result.success).toBe(true);
  });

  it("rejects density value not in enum", () => {
    const bad = { ...validTheme, shape: { ...validTheme.shape, density: "extra-dense" } };
    const result = themeTokensSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });
});

describe("themeTokensSchema — TOK-04: motion tokens", () => {
  it("accepts valid motion token values", () => {
    const result = themeTokensSchema.safeParse(validTheme);
    expect(result.success).toBe(true);
  });

  it("rejects a theme missing motion.durationFast", () => {
    const bad = { ...validTheme, motion: { ...validTheme.motion } };
    delete (bad.motion as any)["durationFast"];
    const result = themeTokensSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// TYPO-01 / TYPO-02 — failing stubs (RED state, Plan 07-01)
// These tests FAIL until Plan 07-02 extends the schema.
// ---------------------------------------------------------------------------

const validThemeWithTypo = {
  ...validTheme,
  typography: {
    ...validTheme.typography,
    headingFontFamily: "Playfair Display",
    bodyFontFamily: "Source Sans 3",
    headingFontWeight: 700,
    bodyFontWeight: 400,
    headingFontStyle: "normal",
  },
};

describe("themeTokensSchema -- TYPO-01: typography extension fields", () => {
  it("accepts a theme with all 5 new typography fields", () => {
    const result = themeTokensSchema.safeParse(validThemeWithTypo);
    expect(result.success).toBe(true);
  });

  it("backfills defaults when new fields are missing (backward compat)", () => {
    // validTheme does NOT include the new fields — schema must default them
    const result = themeTokensSchema.safeParse(validTheme);
    expect(result.success).toBe(true);
    const data = (result as { success: true; data: any }).data;
    expect(data.typography.headingFontFamily).toEqual("Inter");
    expect(data.typography.bodyFontWeight).toEqual(400);
  });

  it("parsed output includes headingFontWeight default of 700", () => {
    const result = themeTokensSchema.safeParse(validTheme);
    expect(result.success).toBe(true);
    const data = (result as { success: true; data: any }).data;
    expect(data.typography.headingFontWeight).toEqual(700);
  });

  it("parsed output includes headingFontStyle default of 'normal'", () => {
    const result = themeTokensSchema.safeParse(validTheme);
    expect(result.success).toBe(true);
    const data = (result as { success: true; data: any }).data;
    expect(data.typography.headingFontStyle).toEqual("normal");
  });

  it("accepts headingFontWeight at boundary 100", () => {
    const theme = { ...validThemeWithTypo, typography: { ...validThemeWithTypo.typography, headingFontWeight: 100 } };
    const result = themeTokensSchema.safeParse(theme);
    expect(result.success).toBe(true);
  });

  it("accepts headingFontWeight at boundary 900", () => {
    const theme = { ...validThemeWithTypo, typography: { ...validThemeWithTypo.typography, headingFontWeight: 900 } };
    const result = themeTokensSchema.safeParse(theme);
    expect(result.success).toBe(true);
  });

  it("accepts headingFontStyle 'italic'", () => {
    const theme = { ...validThemeWithTypo, typography: { ...validThemeWithTypo.typography, headingFontStyle: "italic" } };
    const result = themeTokensSchema.safeParse(theme);
    expect(result.success).toBe(true);
  });
});

describe("themeTokensSchema -- TYPO-02: bodyFontWeight legibility floor", () => {
  it("rejects bodyFontWeight below 300 (e.g. 200)", () => {
    const theme = { ...validThemeWithTypo, typography: { ...validThemeWithTypo.typography, bodyFontWeight: 200 } };
    const result = themeTokensSchema.safeParse(theme);
    expect(result.success).toBe(false);
  });

  it("accepts bodyFontWeight at floor boundary 300", () => {
    const theme = { ...validThemeWithTypo, typography: { ...validThemeWithTypo.typography, bodyFontWeight: 300 } };
    const result = themeTokensSchema.safeParse(theme);
    expect(result.success).toBe(true);
  });

  it("accepts bodyFontWeight at ceiling 900", () => {
    const theme = { ...validThemeWithTypo, typography: { ...validThemeWithTypo.typography, bodyFontWeight: 900 } };
    const result = themeTokensSchema.safeParse(theme);
    expect(result.success).toBe(true);
  });

  it("rejects bodyFontWeight of 100", () => {
    const theme = { ...validThemeWithTypo, typography: { ...validThemeWithTypo.typography, bodyFontWeight: 100 } };
    const result = themeTokensSchema.safeParse(theme);
    expect(result.success).toBe(false);
  });
});

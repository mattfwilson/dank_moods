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

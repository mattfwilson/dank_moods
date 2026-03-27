// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ThemeTokens } from "@/lib/tokens";

// Minimal valid ThemeTokens fixture with hardcoded hex values
const darkColors = {
  background: "#0f172a",
  foreground: "#f8fafc",
  card: "#1e293b",
  "card-foreground": "#f8fafc",
  popover: "#1e293b",
  "popover-foreground": "#f8fafc",
  primary: "#6366f1",
  "primary-foreground": "#ffffff",
  secondary: "#334155",
  "secondary-foreground": "#f1f5f9",
  muted: "#1e293b",
  "muted-foreground": "#94a3b8",
  accent: "#6366f1",
  "accent-foreground": "#ffffff",
  destructive: "#ef4444",
  "destructive-foreground": "#ffffff",
  border: "#334155",
  input: "#334155",
  ring: "#6366f1",
  "chart-1": "#6366f1",
  "chart-2": "#22d3ee",
  "chart-3": "#a3e635",
  "chart-4": "#f59e0b",
  "chart-5": "#ef4444",
};

const lightColors = {
  background: "#ffffff",
  foreground: "#0f172a",
  card: "#ffffff",
  "card-foreground": "#0f172a",
  popover: "#ffffff",
  "popover-foreground": "#0f172a",
  primary: "#4f46e5",
  "primary-foreground": "#ffffff",
  secondary: "#f1f5f9",
  "secondary-foreground": "#1e293b",
  muted: "#f1f5f9",
  "muted-foreground": "#64748b",
  accent: "#f1f5f9",
  "accent-foreground": "#1e293b",
  destructive: "#ef4444",
  "destructive-foreground": "#ffffff",
  border: "#e2e8f0",
  input: "#e2e8f0",
  ring: "#4f46e5",
  "chart-1": "#4f46e5",
  "chart-2": "#0891b2",
  "chart-3": "#65a30d",
  "chart-4": "#d97706",
  "chart-5": "#dc2626",
};

const mockTokens: ThemeTokens = {
  colors: {
    light: lightColors,
    dark: darkColors,
  },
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
    durationFast: "150ms",
    durationBase: "300ms",
    durationSlow: "500ms",
    easingDefault: "ease",
    easingEnter: "ease-out",
    easingExit: "ease-in",
  },
};

describe("applyTheme", () => {
  beforeEach(() => {
    // Clear any previously set CSS variables before each test
    document.documentElement.removeAttribute("style");
    vi.restoreAllMocks();
  });

  it("Test 1: calls setProperty exactly 24 times when mode is dark", async () => {
    const { applyTheme } = await import("@/lib/injector");
    const spy = vi.spyOn(document.documentElement.style, "setProperty");
    applyTheme(mockTokens, "dark");
    expect(spy).toHaveBeenCalledTimes(24);
  });

  it("Test 2: --background is a non-empty oklch() string after dark mode", async () => {
    const { applyTheme } = await import("@/lib/injector");
    applyTheme(mockTokens, "dark");
    const value = document.documentElement.style.getPropertyValue("--background");
    expect(value).toBeTruthy();
    expect(value).toMatch(/^oklch\(/);
  });

  it("Test 3: all 24 CSS variables match /^oklch(/ regex after dark mode", async () => {
    const { applyTheme } = await import("@/lib/injector");
    applyTheme(mockTokens, "dark");
    const keys = Object.keys(darkColors);
    for (const key of keys) {
      const value = document.documentElement.style.getPropertyValue(`--${key}`);
      expect(value).toMatch(/^oklch\(/);
    }
  });

  it("Test 4: light mode --background reflects light color set (different from dark)", async () => {
    const { applyTheme } = await import("@/lib/injector");
    applyTheme(mockTokens, "dark");
    const darkBg = document.documentElement.style.getPropertyValue("--background");

    document.documentElement.removeAttribute("style");

    applyTheme(mockTokens, "light");
    const lightBg = document.documentElement.style.getPropertyValue("--background");

    expect(lightBg).toMatch(/^oklch\(/);
    // dark: #0f172a, light: #ffffff — should produce different oklch values
    expect(lightBg).not.toBe(darkBg);
  });

  it("Test 5: invalid hex (#000000) writes oklch(0 0 0) without throwing", async () => {
    const { applyTheme } = await import("@/lib/injector");
    const tokensWithBlack: ThemeTokens = {
      ...mockTokens,
      colors: {
        ...mockTokens.colors,
        dark: { ...darkColors, background: "#000000" },
      },
    };
    expect(() => applyTheme(tokensWithBlack, "dark")).not.toThrow();
    const value = document.documentElement.style.getPropertyValue("--background");
    expect(value).toMatch(/^oklch\(/);
  });

  it("Test 6: applyTheme does not throw with a fully valid ThemeTokens object", async () => {
    const { applyTheme } = await import("@/lib/injector");
    expect(() => applyTheme(mockTokens, "dark")).not.toThrow();
    expect(() => applyTheme(mockTokens, "light")).not.toThrow();
  });
});

import { describe, it, vi, expect, beforeEach } from "vitest";
import type { ThemeTokens } from "@/lib/tokens";

// Sidebar color set shared for both modes
const sidebarColors = {
  sidebar: "#1e293b",
  "sidebar-foreground": "#f1f5f9",
  "sidebar-primary": "#4f46e5",
  "sidebar-primary-foreground": "#ffffff",
  "sidebar-accent": "#334155",
  "sidebar-accent-foreground": "#cbd5e1",
  "sidebar-border": "#334155",
  "sidebar-ring": "#4f46e5",
};

// All WCAG pairs verified to pass 4.5:1 in both modes
const darkColors = {
  background: "#0f172a",
  foreground: "#f8fafc",
  card: "#1e293b",
  "card-foreground": "#f8fafc",
  popover: "#1e293b",
  "popover-foreground": "#f8fafc",
  primary: "#4f46e5",          // indigo-600: 6.29:1 with #ffffff
  "primary-foreground": "#ffffff",
  secondary: "#334155",
  "secondary-foreground": "#f1f5f9",
  muted: "#1e293b",
  "muted-foreground": "#94a3b8",
  accent: "#4f46e5",           // same as primary, 6.29:1 with #ffffff
  "accent-foreground": "#ffffff",
  destructive: "#b91c1c",      // red-700: 6.47:1 with #ffffff
  "destructive-foreground": "#ffffff",
  border: "#334155",
  input: "#334155",
  ring: "#4f46e5",
  "chart-1": "#4f46e5",
  "chart-2": "#22d3ee",
  "chart-3": "#a3e635",
  "chart-4": "#f59e0b",
  "chart-5": "#ef4444",
  ...sidebarColors,
};

const lightColors = {
  background: "#ffffff",
  foreground: "#0f172a",
  card: "#ffffff",
  "card-foreground": "#0f172a",
  popover: "#ffffff",
  "popover-foreground": "#0f172a",
  primary: "#4f46e5",          // indigo-600: 6.29:1 with #ffffff
  "primary-foreground": "#ffffff",
  secondary: "#f1f5f9",
  "secondary-foreground": "#1e293b",
  muted: "#f1f5f9",
  "muted-foreground": "#475569",  // slate-600: 6.92:1 with #f1f5f9
  accent: "#f1f5f9",
  "accent-foreground": "#1e293b",
  destructive: "#b91c1c",      // red-700: 6.47:1 with #ffffff
  "destructive-foreground": "#ffffff",
  border: "#e2e8f0",
  input: "#e2e8f0",
  ring: "#4f46e5",
  "chart-1": "#4f46e5",
  "chart-2": "#0891b2",
  "chart-3": "#65a30d",
  "chart-4": "#d97706",
  "chart-5": "#dc2626",
  ...sidebarColors,
};

const VALID_THEME: ThemeTokens = {
  colors: { light: lightColors, dark: darkColors },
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

// Low-contrast theme: #cccccc/#aaaaaa pairs all fail WCAG
const lowContrastColors = {
  ...lightColors,
  foreground: "#999999",          // #999999 on #ffffff = 2.85:1 — fails
  "card-foreground": "#999999",
};

const LOW_CONTRAST_THEME: ThemeTokens = {
  ...VALID_THEME,
  colors: {
    light: { ...lowContrastColors },
    dark: { ...darkColors, foreground: "#666666" }, // #666666 on #0f172a = 2.x:1 fails
  },
};

const mockParseFn = vi.fn();

vi.mock("@anthropic-ai/sdk", () => {
  const MockAnthropic = vi.fn().mockImplementation(function () {
    return {
      messages: {
        parse: mockParseFn,
      },
    };
  });
  return { default: MockAnthropic };
});

describe("POST /api/generate", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("valid LLM output returns theme and narrative", async () => {
    mockParseFn.mockResolvedValueOnce({
      parsed_output: { ...VALID_THEME, narrative: "A bold indigo theme." },
    });

    const { callWithRetryForTest } = await import("@/app/api/generate/route");
    const result = await callWithRetryForTest("make a blue theme");

    expect(result.theme).toBeDefined();
    expect(result.narrative).toBe("A bold indigo theme.");
    expect((result as { fallback?: boolean }).fallback).toBeUndefined();
  });

  it("retry on first Zod failure, second attempt succeeds", async () => {
    // First attempt: invalid schema output
    mockParseFn.mockResolvedValueOnce({ parsed_output: { invalid: "not a theme" } });
    // Second attempt: valid
    mockParseFn.mockResolvedValueOnce({
      parsed_output: { ...VALID_THEME, narrative: "Retry succeeded." },
    });

    const { callWithRetryForTest } = await import("@/app/api/generate/route");
    const result = await callWithRetryForTest("retry test");

    expect(mockParseFn).toHaveBeenCalledTimes(2);
    expect(result.theme).toBeDefined();
    expect(result.narrative).toBe("Retry succeeded.");
  });

  it("both attempts fail Zod — returns nearest-preset fallback", async () => {
    mockParseFn
      .mockResolvedValueOnce({ parsed_output: { invalid: "bad" } })
      .mockResolvedValueOnce({ parsed_output: { invalid: "bad" } });

    const { callWithRetryForTest } = await import("@/app/api/generate/route");
    const result = await callWithRetryForTest("both fail");

    expect(mockParseFn).toHaveBeenCalledTimes(2);
    expect((result as { fallback?: boolean }).fallback).toBe(true);
    expect(result.theme).toBeDefined();
  });

  it("base64 image present — image block appears before text in content array", async () => {
    let capturedMessages: unknown[] = [];
    mockParseFn.mockImplementationOnce(async (params: { messages: unknown[] }) => {
      capturedMessages = params.messages;
      return { parsed_output: { ...VALID_THEME, narrative: "With image." } };
    });

    const { callWithRetryForTest } = await import("@/app/api/generate/route");
    await callWithRetryForTest("with image", "base64data==", "image/jpeg");

    const message = capturedMessages[0] as { role: string; content: unknown[] };
    const content = message.content;
    expect(content[0]).toMatchObject({ type: "image" });
    expect(content[1]).toMatchObject({ type: "text" });
    expect(content.length).toBe(2);
  });

  it("no image — content array contains only text block", async () => {
    let capturedMessages: unknown[] = [];
    mockParseFn.mockImplementationOnce(async (params: { messages: unknown[] }) => {
      capturedMessages = params.messages;
      return { parsed_output: { ...VALID_THEME, narrative: "Text only." } };
    });

    const { callWithRetryForTest } = await import("@/app/api/generate/route");
    await callWithRetryForTest("text only prompt");

    const message = capturedMessages[0] as { role: string; content: unknown[] };
    const content = message.content;
    expect(content.length).toBe(1);
    expect(content[0]).toMatchObject({ type: "text" });
  });

  it("narrative string from LLM is included in response body", async () => {
    const expectedNarrative = "A calm and professional atmosphere with deep navy tones.";
    mockParseFn.mockResolvedValueOnce({
      parsed_output: { ...VALID_THEME, narrative: expectedNarrative },
    });

    const { callWithRetryForTest } = await import("@/app/api/generate/route");
    const result = await callWithRetryForTest("narrative test");

    expect(result.narrative).toBe(expectedNarrative);
  });

  it("retry on first WCAG failure, second attempt passes WCAG", async () => {
    // First attempt: low contrast theme (fails WCAG)
    mockParseFn.mockResolvedValueOnce({
      parsed_output: { ...LOW_CONTRAST_THEME, narrative: "Low contrast." },
    });
    // Second attempt: valid high contrast
    mockParseFn.mockResolvedValueOnce({
      parsed_output: { ...VALID_THEME, narrative: "Good contrast." },
    });

    const { callWithRetryForTest } = await import("@/app/api/generate/route");
    const result = await callWithRetryForTest("wcag retry");

    expect(mockParseFn).toHaveBeenCalledTimes(2);
    expect((result as { fallback?: boolean }).fallback).toBeUndefined();
    expect(result.narrative).toBe("Good contrast.");
  });

  it("both attempts fail WCAG — nearest-preset fallback applied", async () => {
    mockParseFn
      .mockResolvedValueOnce({ parsed_output: { ...LOW_CONTRAST_THEME, narrative: "Low 1." } })
      .mockResolvedValueOnce({ parsed_output: { ...LOW_CONTRAST_THEME, narrative: "Low 2." } });

    const { callWithRetryForTest } = await import("@/app/api/generate/route");
    const result = await callWithRetryForTest("both wcag fail");

    expect(mockParseFn).toHaveBeenCalledTimes(2);
    expect((result as { fallback?: boolean }).fallback).toBe(true);
    expect(result.theme).toBeDefined();
  });
});

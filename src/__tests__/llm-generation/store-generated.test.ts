import { describe, it, vi, expect, beforeEach } from "vitest";
import type { ThemeTokens } from "@/lib/tokens";

const mockApplyTheme = vi.fn();

vi.mock("@/lib/injector", () => ({
  applyTheme: mockApplyTheme,
}));

vi.mock("@/lib/themes", () => ({
  PRESETS: {
    slate: {
      colors: {
        light: { background: "#ffffff", foreground: "#0f172a" },
        dark: { background: "#0f172a", foreground: "#f8fafc" },
      },
    },
  },
  PRESET_NAMES: ["slate"],
}));

// Minimal valid ThemeTokens fixture
const VALID_THEME: ThemeTokens = {
  colors: {
    light: {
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
      sidebar: "#f1f5f9",
      "sidebar-foreground": "#0f172a",
      "sidebar-primary": "#4f46e5",
      "sidebar-primary-foreground": "#ffffff",
      "sidebar-accent": "#e2e8f0",
      "sidebar-accent-foreground": "#1e293b",
      "sidebar-border": "#e2e8f0",
      "sidebar-ring": "#4f46e5",
    },
    dark: {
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
      sidebar: "#1e293b",
      "sidebar-foreground": "#f1f5f9",
      "sidebar-primary": "#6366f1",
      "sidebar-primary-foreground": "#ffffff",
      "sidebar-accent": "#334155",
      "sidebar-accent-foreground": "#cbd5e1",
      "sidebar-border": "#334155",
      "sidebar-ring": "#6366f1",
    },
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

describe("ThemeStore — generated theme extension", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // Mock localStorage for store tests
    const localStorageMock = {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    };
    Object.defineProperty(globalThis, "localStorage", {
      value: localStorageMock,
      writable: true,
    });
  });

  it("setGeneratedTheme sets generatedTheme in store", async () => {
    const { useThemeStore } = await import("@/store/theme-store");
    useThemeStore.setState({ generatedTheme: null, generatedNarrative: null, activePreset: "slate" });

    useThemeStore.getState().setGeneratedTheme(VALID_THEME, "A vibrant theme.");

    expect(useThemeStore.getState().generatedTheme).toBe(VALID_THEME);
  });

  it("setGeneratedTheme sets generatedNarrative in store", async () => {
    const { useThemeStore } = await import("@/store/theme-store");
    useThemeStore.setState({ generatedTheme: null, generatedNarrative: null, activePreset: "slate" });

    useThemeStore.getState().setGeneratedTheme(VALID_THEME, "A vibrant theme.");

    expect(useThemeStore.getState().generatedNarrative).toBe("A vibrant theme.");
  });

  it("setGeneratedTheme sets activePreset to 'generated'", async () => {
    const { useThemeStore } = await import("@/store/theme-store");
    useThemeStore.setState({ activePreset: "slate", generatedTheme: null });

    useThemeStore.getState().setGeneratedTheme(VALID_THEME, "Theme narrative.");

    expect(useThemeStore.getState().activePreset).toBe("generated");
  });

  it("setPreset after setGeneratedTheme: activePreset changes but generatedTheme stays", async () => {
    const { useThemeStore } = await import("@/store/theme-store");
    useThemeStore.setState({ activePreset: "slate", generatedTheme: null });

    useThemeStore.getState().setGeneratedTheme(VALID_THEME, "A theme.");
    expect(useThemeStore.getState().activePreset).toBe("generated");

    useThemeStore.getState().setPreset("slate");

    expect(useThemeStore.getState().activePreset).toBe("slate");
    expect(useThemeStore.getState().generatedTheme).toBe(VALID_THEME);
  });

  it("setMode with activePreset='generated' uses generatedTheme not PRESETS['generated']", async () => {
    const { useThemeStore } = await import("@/store/theme-store");
    useThemeStore.setState({
      activePreset: "generated",
      generatedTheme: VALID_THEME,
      activeMode: "dark",
    });

    useThemeStore.getState().setMode("light");

    // Should call applyTheme with generatedTheme, not crash or call with undefined
    expect(mockApplyTheme).toHaveBeenCalledWith(VALID_THEME, "light");
  });

  it("setMode('dark') with generated theme active passes generatedTheme tokens to applyTheme", async () => {
    const { useThemeStore } = await import("@/store/theme-store");
    useThemeStore.setState({
      activePreset: "generated",
      generatedTheme: VALID_THEME,
      activeMode: "light",
    });

    useThemeStore.getState().setMode("dark");

    expect(mockApplyTheme).toHaveBeenCalledWith(VALID_THEME, "dark");
  });
});

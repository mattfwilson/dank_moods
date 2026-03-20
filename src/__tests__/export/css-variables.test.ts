import { describe, it, expect } from "vitest";
import { formatCssVariables } from "@/lib/export/css-variables";
import { PRESETS } from "@/lib/themes";

const slatePreset = PRESETS["slate"];

describe("formatCssVariables", () => {
  it("starts with :root {", () => {
    const result = formatCssVariables(slatePreset, "light");
    expect(result).toMatch(/^:root \{/);
  });

  it("ends with closing brace", () => {
    const result = formatCssVariables(slatePreset, "light");
    expect(result).toMatch(/\n\}$/);
  });

  it("contains --background with correct light value", () => {
    const result = formatCssVariables(slatePreset, "light");
    expect(result).toContain("  --background: #f8fafc;");
  });

  it("contains --primary with correct light value", () => {
    const result = formatCssVariables(slatePreset, "light");
    expect(result).toContain("  --primary: #2563eb;");
  });

  it("contains all 30 ShadcnColorSet keys", () => {
    const result = formatCssVariables(slatePreset, "light");
    const expectedKeys = [
      "background", "foreground", "card", "card-foreground",
      "popover", "popover-foreground", "primary", "primary-foreground",
      "secondary", "secondary-foreground", "muted", "muted-foreground",
      "accent", "accent-foreground", "destructive", "destructive-foreground",
      "border", "input", "ring",
      "chart-1", "chart-2", "chart-3", "chart-4", "chart-5",
      "sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground",
      "sidebar-accent", "sidebar-accent-foreground", "sidebar-border", "sidebar-ring",
    ];
    for (const key of expectedKeys) {
      expect(result).toContain(`--${key}:`);
    }
  });

  it("uses dark mode values when mode is dark", () => {
    const result = formatCssVariables(slatePreset, "dark");
    expect(result).toContain("  --background: #0f172a;");
    expect(result).toContain("  --primary: #3b82f6;");
  });
});

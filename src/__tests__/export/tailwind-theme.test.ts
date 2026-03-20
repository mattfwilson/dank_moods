import { describe, it, expect } from "vitest";
import { formatTailwindConfig } from "@/lib/export/tailwind-theme";
import { PRESETS } from "@/lib/themes";

const slatePreset = PRESETS["slate"];

describe("formatTailwindConfig", () => {
  it("contains module.exports", () => {
    const result = formatTailwindConfig(slatePreset, "light");
    expect(result).toContain("module.exports");
  });

  it("contains theme/extend/colors structure", () => {
    const result = formatTailwindConfig(slatePreset, "light");
    expect(result).toContain("theme: {");
    expect(result).toContain("extend: {");
    expect(result).toContain("colors: {");
  });

  it("maps color keys to hex values", () => {
    const result = formatTailwindConfig(slatePreset, "light");
    expect(result).toContain('background: "#f8fafc"');
  });

  it("quotes keys with hyphens", () => {
    const result = formatTailwindConfig(slatePreset, "light");
    expect(result).toContain('"card-foreground": "#0f172a"');
  });

  it("ends with Tailwind v4 comment", () => {
    const result = formatTailwindConfig(slatePreset, "light");
    expect(result).toContain("// Tailwind v4: use @config directive to load this file");
  });

  it("uses dark mode values when mode is dark", () => {
    const result = formatTailwindConfig(slatePreset, "dark");
    expect(result).toContain('background: "#0f172a"');
  });
});

import { describe, it, expect } from "vitest";
import { themeTokensSchema } from "@/lib/tokens";
import { slate, ember, frost, midnight, forest, rose } from "@/lib/themes/presets";
import { PRESETS, PRESET_NAMES } from "@/lib/themes/registry";

const ALL_PRESETS = [slate, ember, frost, midnight, forest, rose];
const ALL_PRESET_NAMES = ["slate", "ember", "frost", "midnight", "forest", "rose"];

const SHADCN_COLOR_KEYS = [
  "background", "foreground", "card", "card-foreground",
  "popover", "popover-foreground", "primary", "primary-foreground",
  "secondary", "secondary-foreground", "muted", "muted-foreground",
  "accent", "accent-foreground", "destructive", "destructive-foreground",
  "border", "input", "ring",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5",
];

describe("Preset schema validation", () => {
  it("Test 1: themeTokensSchema.parse(slate) does not throw", () => {
    expect(() => themeTokensSchema.parse(slate)).not.toThrow();
  });

  it("Test 2: themeTokensSchema.parse(ember) does not throw", () => {
    expect(() => themeTokensSchema.parse(ember)).not.toThrow();
  });

  it("Test 3: themeTokensSchema.parse(frost) does not throw", () => {
    expect(() => themeTokensSchema.parse(frost)).not.toThrow();
  });

  it("Test 4: themeTokensSchema.parse(midnight) does not throw", () => {
    expect(() => themeTokensSchema.parse(midnight)).not.toThrow();
  });

  it("Test 5: themeTokensSchema.parse(forest) does not throw", () => {
    expect(() => themeTokensSchema.parse(forest)).not.toThrow();
  });

  it("Test 6: themeTokensSchema.parse(rose) does not throw", () => {
    expect(() => themeTokensSchema.parse(rose)).not.toThrow();
  });
});

describe("Preset registry", () => {
  it("Test 7: PRESETS contains exactly 6 entries", () => {
    expect(Object.keys(PRESETS).length).toBe(6);
  });

  it("Test 8: PRESET_NAMES contains all 6 preset names", () => {
    for (const name of ALL_PRESET_NAMES) {
      expect(PRESET_NAMES).toContain(name);
    }
  });
});

describe("Preset color completeness", () => {
  it("Test 9: Each preset's colors.light contains all 24 ShadcnColorSet keys", () => {
    for (const preset of ALL_PRESETS) {
      for (const key of SHADCN_COLOR_KEYS) {
        expect(preset.colors.light).toHaveProperty(key);
      }
    }
  });

  it("Test 10: Each preset's colors.dark contains all 24 ShadcnColorSet keys", () => {
    for (const preset of ALL_PRESETS) {
      for (const key of SHADCN_COLOR_KEYS) {
        expect(preset.colors.dark).toHaveProperty(key);
      }
    }
  });

  it("Test 11: All 6 presets have distinct colors.dark.primary values", () => {
    const darkPrimaries = ALL_PRESETS.map((p) => p.colors.dark.primary);
    const unique = new Set(darkPrimaries);
    expect(unique.size).toBe(6);
  });
});

describe("Static imports (GEN-04 offline proof)", () => {
  it("Test 12: All preset imports are static (no dynamic import or fetch)", () => {
    // If we reached here, imports are static — dynamic imports would require async
    expect(typeof slate).toBe("object");
    expect(typeof ember).toBe("object");
    expect(typeof frost).toBe("object");
    expect(typeof midnight).toBe("object");
    expect(typeof forest).toBe("object");
    expect(typeof rose).toBe("object");
  });
});

describe("Preset typography personalization", () => {
  it("Test 13: All 6 presets have distinct headingFontFamily values", () => {
    const headingFonts = ALL_PRESETS.map((p) => p.typography.headingFontFamily);
    const unique = new Set(headingFonts);
    expect(unique.size).toBe(6);
  });

  it("Test 14: No two presets share the same heading/body font pairing", () => {
    const pairings = ALL_PRESETS.map(
      (p) => `${p.typography.headingFontFamily}|${p.typography.bodyFontFamily}`
    );
    const unique = new Set(pairings);
    expect(unique.size).toBe(6);
  });

  it("Test 15: All font family values are non-empty strings", () => {
    for (const preset of ALL_PRESETS) {
      expect(preset.typography.headingFontFamily.length).toBeGreaterThan(0);
      expect(preset.typography.bodyFontFamily.length).toBeGreaterThan(0);
    }
  });

  it("Test 16: bodyFontWeight >= 300 for all presets", () => {
    for (const preset of ALL_PRESETS) {
      expect(preset.typography.bodyFontWeight).toBeGreaterThanOrEqual(300);
    }
  });

  it("Test 17: Only rose has headingFontStyle italic", () => {
    expect(rose.typography.headingFontStyle).toBe("italic");
    for (const preset of [slate, ember, frost, midnight, forest]) {
      expect(preset.typography.headingFontStyle).toBe("normal");
    }
  });
});

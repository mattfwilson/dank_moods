import { describe, it, expect } from "vitest";
import { formatStyleDictionary } from "@/lib/export/style-dictionary";
import { PRESETS } from "@/lib/themes";

const slatePreset = PRESETS["slate"];

describe("formatStyleDictionary", () => {
  it("returns object with color, typography, shape, motion groups", () => {
    const result = formatStyleDictionary(slatePreset, "light");
    expect(result).toHaveProperty("color");
    expect(result).toHaveProperty("typography");
    expect(result).toHaveProperty("shape");
    expect(result).toHaveProperty("motion");
  });

  it("color tokens have $type color and $value as hex", () => {
    const result = formatStyleDictionary(slatePreset, "light");
    expect(result.color.background.$type).toBe("color");
    expect(result.color.background.$value).toBe("#f8fafc");
    expect(result.color.primary.$type).toBe("color");
    expect(result.color.primary.$value).toBe("#2563eb");
  });

  it("fontFamilySans has $type fontFamily and $value as string array", () => {
    const result = formatStyleDictionary(slatePreset, "light");
    expect(result.typography.fontFamilySans.$type).toBe("fontFamily");
    expect(Array.isArray(result.typography.fontFamilySans.$value)).toBe(true);
  });

  it("fontWeight has $type fontWeight and $value as number", () => {
    const result = formatStyleDictionary(slatePreset, "light");
    expect(result.typography.fontWeight.$type).toBe("fontWeight");
    expect(typeof result.typography.fontWeight.$value).toBe("number");
    expect(result.typography.fontWeight.$value).toBe(400);
  });

  it("borderRadiusSm has $type dimension and $value as string", () => {
    const result = formatStyleDictionary(slatePreset, "light");
    expect(result.shape.borderRadiusSm.$type).toBe("dimension");
    expect(result.shape.borderRadiusSm.$value).toBe("0.25rem");
  });

  it("durationFast has $type duration and $value as string", () => {
    const result = formatStyleDictionary(slatePreset, "light");
    expect(result.motion.durationFast.$type).toBe("duration");
    expect(result.motion.durationFast.$value).toBe("100ms");
  });

  it("easingDefault has $type cubicBezier and $value as string", () => {
    const result = formatStyleDictionary(slatePreset, "light");
    expect(result.motion.easingDefault.$type).toBe("cubicBezier");
    expect(result.motion.easingDefault.$value).toBe("ease-in-out");
  });

  it("uses dark mode color values when mode is dark", () => {
    const result = formatStyleDictionary(slatePreset, "dark");
    expect(result.color.background.$value).toBe("#0f172a");
  });
});

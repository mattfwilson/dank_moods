import { describe, it, expect } from "vitest";
import { hexToHslChannels } from "../../lib/tokens/color";

describe("hexToHslChannels — hex-to-HSL-channel converter", () => {
  it("converts #ffffff (white) to '0 0% 100%'", () => {
    expect(hexToHslChannels("#ffffff")).toBe("0 0% 100%");
  });

  it("converts #000000 (black) to '0 0% 0%'", () => {
    expect(hexToHslChannels("#000000")).toBe("0 0% 0%");
  });

  it("converts #0f172a to the correct HSL channel string (hue ~222, low saturation, low lightness)", () => {
    const result = hexToHslChannels("#0f172a");
    // #0f172a = RGB(15, 23, 42) → H≈222.2, S≈47.4%, L≈11.2%
    expect(result).toMatch(/^222\.\d+ \d+(\.\d+)?% \d+(\.\d+)?%$/);
  });

  it("handles 8-digit hex by stripping alpha and computing correct HSL (same result as 6-digit base)", () => {
    const sixDigit = hexToHslChannels("#0f172a");
    const eightDigit = hexToHslChannels("#0f172a80");
    expect(sixDigit).toBe(eightDigit);
  });

  it("returns a string in 'H S% L%' format with no hsl() wrapper", () => {
    const result = hexToHslChannels("#1d4ed8");
    expect(result).not.toContain("hsl(");
    expect(result).toMatch(/^\d+(\.\d+)? \d+(\.\d+)?% \d+(\.\d+)?%$/);
  });

  it("produces a result for a fully saturated red #ff0000", () => {
    const result = hexToHslChannels("#ff0000");
    // #ff0000 = H=0, S=100%, L=50%
    expect(result).toBe("0 100% 50%");
  });
});

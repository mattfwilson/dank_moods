// src/lib/tokens/color.ts
// Converts a hex color string to the HSL channel format required by legacy shadcn/ui:
// "H S% L%" (no hsl() wrapper, no commas)
// Example: "#0f172a" → "222.2 47.4% 11.2%"
//
// Note: shadcn/ui + Tailwind 4 now uses OKLCH internally. This converter is built
// as specified by Phase 1 CONTEXT.md. Phase 2 determines which injection format to use.

export function hexToHslChannels(hex: string): string {
  // Strip alpha channel if 8-digit hex (#rrggbbaa → #rrggbb)
  const base = hex.length === 9 ? hex.slice(0, 7) : hex;

  const r = parseInt(base.slice(1, 3), 16) / 255;
  const g = parseInt(base.slice(3, 5), 16) / 255;
  const b = parseInt(base.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case r: h = ((g - b) / delta + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / delta + 2) / 6; break;
      case b: h = ((r - g) / delta + 4) / 6; break;
    }
  }

  const hDeg = Math.round(h * 3600) / 10;   // 1 decimal place
  const sPct = Math.round(s * 1000) / 10;    // 1 decimal place
  const lPct = Math.round(l * 1000) / 10;    // 1 decimal place

  return `${hDeg} ${sPct}% ${lPct}%`;
}

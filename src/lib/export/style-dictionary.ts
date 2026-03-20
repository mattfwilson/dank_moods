import type { ThemeTokens } from "@/lib/tokens";

type DTCGToken = {
  $type: string;
  $value: string | number | string[];
};

type DTCGGroup = Record<string, DTCGToken>;

export interface StyleDictionaryOutput {
  color: DTCGGroup;
  typography: DTCGGroup;
  shape: DTCGGroup;
  motion: DTCGGroup;
}

export function formatStyleDictionary(
  tokens: ThemeTokens,
  mode: "light" | "dark"
): StyleDictionaryOutput {
  const colors = mode === "dark" ? tokens.colors.dark : tokens.colors.light;

  // Color tokens
  const color: DTCGGroup = {};
  for (const [key, value] of Object.entries(colors)) {
    color[key] = { $type: "color", $value: value };
  }

  // Typography tokens
  const typography: DTCGGroup = {};
  const typo = tokens.typography;

  // fontFamily values are comma-separated strings -> split into arrays
  typography.fontFamilySans = {
    $type: "fontFamily",
    $value: typo.fontFamilySans.split(",").map((s) => s.trim()),
  };
  typography.fontFamilyMono = {
    $type: "fontFamily",
    $value: typo.fontFamilyMono.split(",").map((s) => s.trim()),
  };

  // Font sizes as dimensions
  typography.fontSizeBase = { $type: "dimension", $value: typo.fontSizeBase };
  typography.fontSizeSm = { $type: "dimension", $value: typo.fontSizeSm };
  typography.fontSizeLg = { $type: "dimension", $value: typo.fontSizeLg };
  typography.fontSizeXl = { $type: "dimension", $value: typo.fontSizeXl };

  // Font weights as numbers
  typography.fontWeight = { $type: "fontWeight", $value: typo.fontWeight };
  typography.fontWeightBold = { $type: "fontWeight", $value: typo.fontWeightBold };

  // Line height as number type
  typography.lineHeight = { $type: "number", $value: typo.lineHeight };

  // Shape tokens
  const shape: DTCGGroup = {};
  const sh = tokens.shape;
  shape.borderRadiusSm = { $type: "dimension", $value: sh.borderRadiusSm };
  shape.borderRadiusMd = { $type: "dimension", $value: sh.borderRadiusMd };
  shape.borderRadiusLg = { $type: "dimension", $value: sh.borderRadiusLg };
  shape.borderRadiusFull = { $type: "dimension", $value: sh.borderRadiusFull };
  shape.density = { $type: "dimension", $value: sh.density };

  // Motion tokens
  const motion: DTCGGroup = {};
  const mo = tokens.motion;
  motion.durationFast = { $type: "duration", $value: mo.durationFast };
  motion.durationBase = { $type: "duration", $value: mo.durationBase };
  motion.durationSlow = { $type: "duration", $value: mo.durationSlow };
  motion.easingDefault = { $type: "cubicBezier", $value: mo.easingDefault };
  motion.easingEnter = { $type: "cubicBezier", $value: mo.easingEnter };
  motion.easingExit = { $type: "cubicBezier", $value: mo.easingExit };

  return { color, typography, shape, motion };
}

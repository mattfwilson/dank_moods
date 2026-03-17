// src/lib/tokens/index.ts
// Public API for the tokens module.
// All downstream phases (theming engine, LLM generation, export) import from here.

export {
  hexColorSchema,
  shadcnColorSetSchema,
  typographySchema,
  shapeSchema,
  motionSchema,
  themeTokensSchema,
} from "./schema";

export type {
  ShadcnColorSet,
  TypographyTokens,
  ShapeTokens,
  MotionTokens,
  ThemeTokens,
} from "./schema";

export {
  checkContrast,
} from "./wcag";

export type {
  ContrastPairResult,
  ModeContrastResults,
  ContrastCheckResult,
} from "./wcag";

export { hexToHslChannels } from "./color";

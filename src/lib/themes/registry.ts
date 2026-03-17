import type { ThemeTokens } from "@/lib/tokens";
import { slate, ember, frost, midnight, forest, rose } from "./presets";

export const PRESETS: Record<string, ThemeTokens> = {
  slate,
  ember,
  frost,
  midnight,
  forest,
  rose,
};

export const PRESET_NAMES = Object.keys(PRESETS) as string[];

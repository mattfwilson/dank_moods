import { themeTokensSchema } from "@/lib/tokens";
import type { ThemeTokens } from "@/lib/tokens";

export function encodeThemeUrl(tokens: ThemeTokens): string {
  return btoa(JSON.stringify(tokens));
}

export function decodeThemeUrl(encoded: string): ThemeTokens | null {
  try {
    const json = JSON.parse(atob(encoded));
    return themeTokensSchema.parse(json);
  } catch {
    return null;
  }
}

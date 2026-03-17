// src/lib/injector.ts
import { parse, oklch, formatCss } from "culori";
import type { ThemeTokens, ShadcnColorSet } from "@/lib/tokens";

function hexToOklch(hex: string): string {
  const parsed = parse(hex);
  if (!parsed) return "oklch(0 0 0)";
  const converted = oklch(parsed);
  if (!converted) return "oklch(0 0 0)";
  return formatCss(converted) ?? "oklch(0 0 0)";
}

function applyShadcnColorSet(colorSet: ShadcnColorSet): void {
  const root = document.documentElement;
  for (const [key, hex] of Object.entries(colorSet)) {
    root.style.setProperty(`--${key}`, hexToOklch(hex));
  }
}

export function applyTheme(
  tokens: ThemeTokens,
  mode: "light" | "dark"
): void {
  const colorSet = mode === "dark" ? tokens.colors.dark : tokens.colors.light;
  applyShadcnColorSet(colorSet);
  document.documentElement.classList.toggle("dark", mode === "dark");
}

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

function loadGoogleFont(fontFamily: string, linkId: string, weights: string): void {
  const fontName = fontFamily.split(",")[0].trim().replace(/['"]/g, "");
  const genericKeywords = ["sans-serif", "serif", "monospace", "cursive", "fantasy", "system-ui"];
  if (!fontName || genericKeywords.includes(fontName.toLowerCase())) return;

  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName)}:wght@${weights}&display=swap`;

  let link = document.getElementById(linkId) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.id = linkId;
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  if (link.href !== url) link.href = url;
}

export function applyTheme(
  tokens: ThemeTokens,
  mode: "light" | "dark"
): void {
  const colorSet = mode === "dark" ? tokens.colors.dark : tokens.colors.light;
  applyShadcnColorSet(colorSet);
  document.documentElement.classList.toggle("dark", mode === "dark");

  if (tokens.typography?.fontFamilySans) {
    loadGoogleFont(tokens.typography.fontFamilySans, "dm-font-sans", "300;400;500;600;700;800;900");
    document.body.style.setProperty("--font-sans", tokens.typography.fontFamilySans);
  }

  if (tokens.typography?.fontFamilyMono) {
    loadGoogleFont(tokens.typography.fontFamilyMono, "dm-font-mono", "400;500;700");
    document.body.style.setProperty("--font-mono", tokens.typography.fontFamilyMono);
  }
}

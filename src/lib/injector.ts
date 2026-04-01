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

function toTitleCase(str: string): string {
  return str.split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

function loadGoogleFont(fontFamily: string, linkId: string, weights: string, italic?: boolean): void {
  const fontName = fontFamily.split(",")[0].trim().replace(/['"]/g, "");
  const genericKeywords = ["sans-serif", "serif", "monospace", "cursive", "fantasy", "system-ui"];
  if (!fontName || genericKeywords.includes(fontName.toLowerCase())) return;

  const normalized = toTitleCase(fontName);
  const urlFamily = normalized.replace(/\s+/g, "+");
  let url: string;
  if (italic) {
    url = `https://fonts.googleapis.com/css2?family=${urlFamily}:ital,wght@0,${weights};1,${weights}&display=swap`;
  } else {
    url = `https://fonts.googleapis.com/css2?family=${urlFamily}:wght@${weights}&display=swap`;
  }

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

  if (tokens.typography?.headingFontFamily) {
    const isItalic = tokens.typography.headingFontStyle === "italic";
    loadGoogleFont(
      tokens.typography.headingFontFamily,
      "dm-font-heading",
      String(tokens.typography.headingFontWeight ?? 700),
      isItalic
    );
    document.documentElement.style.setProperty("--font-display", tokens.typography.headingFontFamily);
    document.body.style.setProperty("--font-display", tokens.typography.headingFontFamily);
    document.documentElement.style.setProperty("--font-weight-heading", String(tokens.typography.headingFontWeight ?? 700));
    document.body.style.setProperty("--font-weight-heading", String(tokens.typography.headingFontWeight ?? 700));
  }

  if (tokens.typography?.bodyFontFamily) {
    loadGoogleFont(
      tokens.typography.bodyFontFamily,
      "dm-font-body",
      String(tokens.typography.bodyFontWeight ?? 400)
    );
    document.documentElement.style.setProperty("--font-serif", tokens.typography.bodyFontFamily);
    document.body.style.setProperty("--font-serif", tokens.typography.bodyFontFamily);
    document.documentElement.style.setProperty("--font-weight-body", String(tokens.typography.bodyFontWeight ?? 400));
    document.body.style.setProperty("--font-weight-body", String(tokens.typography.bodyFontWeight ?? 400));
  }
}

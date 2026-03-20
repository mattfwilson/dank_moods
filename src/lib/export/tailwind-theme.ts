import type { ThemeTokens } from "@/lib/tokens";

export function formatTailwindConfig(tokens: ThemeTokens, mode: "light" | "dark"): string {
  const colors = mode === "dark" ? tokens.colors.dark : tokens.colors.light;
  const colorEntries = Object.entries(colors)
    .map(([key, value]) => {
      const propKey = key.includes("-") ? `"${key}"` : key;
      return `      ${propKey}: "${value}",`;
    })
    .join("\n");
  return [
    "/** @type {import('tailwindcss').Config} */",
    "module.exports = {",
    "  theme: {",
    "    extend: {",
    "      colors: {",
    colorEntries,
    "      },",
    "    },",
    "  },",
    "};",
    "// Tailwind v4: use @config directive to load this file",
    "",
  ].join("\n");
}

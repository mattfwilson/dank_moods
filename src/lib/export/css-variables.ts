import type { ThemeTokens } from "@/lib/tokens";

export function formatCssVariables(tokens: ThemeTokens, mode: "light" | "dark"): string {
  const colors = mode === "dark" ? tokens.colors.dark : tokens.colors.light;
  const lines: string[] = [];
  for (const [key, value] of Object.entries(colors)) {
    lines.push(`  --${key}: ${value};`);
  }
  return `:root {\n${lines.join("\n")}\n}`;
}

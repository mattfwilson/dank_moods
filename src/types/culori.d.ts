declare module "culori" {
  export type Color = Record<string, unknown>;

  export function parse(color: string): Color | undefined;
  export function oklch(color: Color | string): Color;
  export function formatCss(color: Color): string;
}

import * as z from "zod";

const hexColorSchema = z.string().regex(
  /^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/,
  "Color must be #rrggbb or #rrggbbaa hex format"
);

const shadcnColorSetSchema = z.object({
  "background":              hexColorSchema,
  "foreground":              hexColorSchema,
  "card":                    hexColorSchema,
  "card-foreground":         hexColorSchema,
  "popover":                 hexColorSchema,
  "popover-foreground":      hexColorSchema,
  "primary":                 hexColorSchema,
  "primary-foreground":      hexColorSchema,
  "secondary":               hexColorSchema,
  "secondary-foreground":    hexColorSchema,
  "muted":                   hexColorSchema,
  "muted-foreground":        hexColorSchema,
  "accent":                  hexColorSchema,
  "accent-foreground":       hexColorSchema,
  "destructive":             hexColorSchema,
  "destructive-foreground":  hexColorSchema,
  "border":                  hexColorSchema,
  "input":                   hexColorSchema,
  "ring":                    hexColorSchema,
  "chart-1":                 hexColorSchema,
  "chart-2":                 hexColorSchema,
  "chart-3":                 hexColorSchema,
  "chart-4":                 hexColorSchema,
  "chart-5":                 hexColorSchema,
  "sidebar":                         hexColorSchema,
  "sidebar-foreground":              hexColorSchema,
  "sidebar-primary":                 hexColorSchema,
  "sidebar-primary-foreground":      hexColorSchema,
  "sidebar-accent":                  hexColorSchema,
  "sidebar-accent-foreground":       hexColorSchema,
  "sidebar-border":                  hexColorSchema,
  "sidebar-ring":                    hexColorSchema,
});

const typographySchema = z.object({
  fontFamilySans:    z.string(),
  fontFamilyMono:    z.string(),
  fontSizeBase:      z.string(),
  fontSizeSm:        z.string(),
  fontSizeLg:        z.string(),
  fontSizeXl:        z.string(),
  fontWeight:        z.number().int().min(100).max(900),
  fontWeightBold:    z.number().int().min(100).max(900),
  lineHeight:        z.string(),
  headingFontFamily: z.string().default("Inter"),
  bodyFontFamily:    z.string().default("Inter"),
  headingFontWeight: z.number().int().min(100).max(900).default(700),
  bodyFontWeight:    z.number().int().min(300).max(900).default(400),
  headingFontStyle:  z.string().default("normal"),
});

const shapeSchema = z.object({
  borderRadiusSm:   z.string(),
  borderRadiusMd:   z.string(),
  borderRadiusLg:   z.string(),
  borderRadiusFull: z.string(),
  density:          z.enum(["compact", "default", "relaxed"]),
});

const motionSchema = z.object({
  durationFast:   z.string(),
  durationBase:   z.string(),
  durationSlow:   z.string(),
  easingDefault:  z.string(),
  easingEnter:    z.string(),
  easingExit:     z.string(),
});

const themeTokensSchema = z.object({
  colors: z.object({
    light: shadcnColorSetSchema,
    dark:  shadcnColorSetSchema,
  }),
  typography: typographySchema,
  shape:      shapeSchema,
  motion:     motionSchema,
});

export { hexColorSchema, shadcnColorSetSchema, typographySchema, shapeSchema, motionSchema, themeTokensSchema };

export type ShadcnColorSet    = z.infer<typeof shadcnColorSetSchema>;
export type TypographyTokens  = z.infer<typeof typographySchema>;
export type ShapeTokens       = z.infer<typeof shapeSchema>;
export type MotionTokens      = z.infer<typeof motionSchema>;
export type ThemeTokens       = z.infer<typeof themeTokensSchema>;

import { z } from "zod";

const hexColorSchema = z.string().regex(/^#[\da-f]{6}$/i);

export const themeConfigurationSchema = z
  .object({
    version: z.number().int().positive().optional(),
    palette: z
      .object({
        background: hexColorSchema.optional(),
        surface: hexColorSchema.optional(),
        foreground: hexColorSchema.optional(),
        muted: hexColorSchema.optional(),
        accent: hexColorSchema.optional(),
        border: hexColorSchema.optional(),
        colorScheme: z.enum(["light", "dark"]).optional(),
      })
      .partial()
      .optional(),
    typography: z
      .object({
        heading: z.string().min(1).optional(),
        body: z.string().min(1).optional(),
      })
      .partial()
      .optional(),
    layout: z
      .object({
        identity: z.string().min(1).optional(),
        hero: z.string().min(1).optional(),
        alignment: z.enum(["left", "center", "right"]).optional(),
      })
      .partial()
      .optional(),
  })
  .passthrough();

export const themeRecordSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  description: z.string().nullable(),
  thumbnail_path: z.string().nullable(),
  configuration: themeConfigurationSchema,
  is_active: z.boolean(),
});

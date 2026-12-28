import { z } from "zod";
import {
  motionRefSchema,
  reducedMotionPolicySchema,
} from "../engines/scene/motion/transition-registry";
import { sequenceStepSchema } from "../engines/scene/motion/sequence-runner";

const hexColorSchema = z.string().regex(/^#[\da-f]{6}$/i);

export const THEME_TIERS = ["free", "custom"] as const;
export const THEME_ENGINES = ["landing", "scene"] as const;
export const LANDING_ORNAMENT_SETS = [
  "none",
  "classic",
  "botanical",
  "terracotta",
  "midnight",
] as const;
export const SCENE_MANIFEST_STATUSES = ["stub", "ready"] as const;
export const SCENE_IDS = [
  "cover",
  "opening-prayer",
  "couple",
  "events",
  "music",
  "gallery",
  "gift",
  "rsvp",
  "wishes",
  "venue",
  "closing-prayer",
] as const;
export const SCENE_REQUIREMENTS = [
  "events",
  "venue",
  "music",
  "gallery",
  "gift",
  "rsvp",
  "wishes",
  "countdown",
] as const;

export const themeSlugSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
export const themeTierSchema = z.enum(THEME_TIERS);
export const themeEngineSchema = z.enum(THEME_ENGINES);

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
  slug: themeSlugSchema,
  description: z.string().nullable(),
  thumbnail_path: z.string().nullable(),
  configuration: themeConfigurationSchema,
  is_active: z.boolean(),
});

const themeManifestBaseSchema = z.object({
  slug: themeSlugSchema,
  tier: themeTierSchema,
  engine: themeEngineSchema,
  displayName: z.string().trim().min(1),
  manifestVersion: z.number().int().positive(),
  previewImage: z.string().trim().min(1).optional(),
});

export const landingThemeManifestSchema = themeManifestBaseSchema.extend({
  engine: z.literal("landing"),
  tier: z.literal("free"),
  ornamentSet: z.enum(LANDING_ORNAMENT_SETS).default("none"),
});

export const sceneIdSchema = z.enum(SCENE_IDS);
export const sceneRequirementSchema = z.enum(SCENE_REQUIREMENTS);
export const sceneComponentKeySchema = z
  .string()
  .regex(/^[a-z][a-z0-9-]{0,47}$/);

export const sceneNavigationConfigSchema = z.object({
  wheel: z.boolean().default(true),
  swipe: z.boolean().default(true),
  keys: z.boolean().default(true),
  buttons: z.literal(true).default(true),
  lockMs: z.number().int().min(150).max(2000).default(450),
});

export const sceneDefinitionSchema = z.object({
  id: sceneIdSchema,
  label: z.string().trim().min(1).max(80),
  component: sceneComponentKeySchema,
  requires: sceneRequirementSchema.optional(),
  enter: motionRefSchema,
  sequence: z.array(sequenceStepSchema).max(20).default([]),
  assets: z.array(z.string().regex(/^[a-z][a-z0-9-]{0,47}$/)).default([]),
});

export const sceneThemeManifestSchema = themeManifestBaseSchema
  .extend({
    engine: z.literal("scene"),
    tier: z.literal("custom"),
    status: z.enum(SCENE_MANIFEST_STATUSES).default("stub"),
    assetsBasePath: z
      .string()
      .regex(/^\/themes\/[a-z0-9]+(-[a-z0-9]+)*$/)
      .optional(),
    scenes: z.array(sceneDefinitionSchema).default([]),
    transitions: z
      .record(z.string().regex(/^[a-z][a-z0-9-]{0,31}$/), motionRefSchema)
      .default({}),
    navigation: sceneNavigationConfigSchema.default({
      wheel: true,
      swipe: true,
      keys: true,
      buttons: true,
      lockMs: 450,
    }),
    reducedMotion: reducedMotionPolicySchema.default("crossfade"),
  })
  .superRefine((manifest, ctx) => {
    const seen = new Set<string>();
    manifest.scenes.forEach((scene, index) => {
      if (seen.has(scene.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate scene id "${scene.id}" in manifest "${manifest.slug}"`,
          path: ["scenes", index, "id"],
        });
      }
      seen.add(scene.id);
    });
  });

export const themeManifestSchema = z.discriminatedUnion("engine", [
  landingThemeManifestSchema,
  sceneThemeManifestSchema,
]);

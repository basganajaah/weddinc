import { z } from "zod";
import { themeSlugSchema } from "../schemas/theme-schema";

export const THEME_ASSET_FORMATS = [
  "svg",
  "webp",
  "avif",
  "png",
  "jpeg",
] as const;

export const THEME_ASSET_ROLES = [
  "texture",
  "illustration",
  "ornament",
  "envelope",
  "frame",
  "preview",
] as const;

export const ASSET_VERIFICATION_STATUSES = [
  "verified",
  "placeholder",
  "unresolved",
] as const;

export const themeAssetKeySchema = z
  .string()
  .regex(/^[a-z][a-z0-9-]{0,47}$/);

/**
 * Relative asset path inside `public/themes/<theme-slug>/`.
 * Prohibits leading slashes, protocol prefixes, and path traversal (`..`).
 */
export const themeAssetRelativePathSchema = z
  .string()
  .regex(/^[a-z0-9][a-z0-9/_-]*\.(svg|webp|avif|png|jpe?g)$/i)
  .refine((value) => !value.includes(".."), {
    message: "Asset path must not contain path traversal segments.",
  });

export const themeAssetEntrySchema = z.object({
  key: themeAssetKeySchema,
  path: themeAssetRelativePathSchema,
  format: z.enum(THEME_ASSET_FORMATS),
  role: z.enum(THEME_ASSET_ROLES),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  source: z.string().trim().min(1),
  license: z.string().trim().min(1),
  attributionRequired: z.boolean(),
  attributionText: z.string().trim().min(1).optional(),
  verificationStatus: z.enum(ASSET_VERIFICATION_STATUSES),
  notes: z.string().trim().min(1).optional(),
});

export const themeAssetBudgetSchema = z.object({
  criticalMaxBytes: z.number().int().positive(),
  totalMaxBytes: z.number().int().positive(),
});

export const themeAssetManifestSchema = z
  .object({
    themeSlug: themeSlugSchema,
    basePath: z.string().regex(/^\/themes\/[a-z0-9]+(-[a-z0-9]+)*$/),
    budgetBytes: themeAssetBudgetSchema,
    assets: z.array(themeAssetEntrySchema),
  })
  .superRefine((manifest, ctx) => {
    const expectedBasePath = `/themes/${manifest.themeSlug}`;
    if (manifest.basePath !== expectedBasePath) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `basePath must equal "${expectedBasePath}"`,
        path: ["basePath"],
      });
    }

    if (manifest.budgetBytes.criticalMaxBytes > manifest.budgetBytes.totalMaxBytes) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "criticalMaxBytes must not exceed totalMaxBytes",
        path: ["budgetBytes", "criticalMaxBytes"],
      });
    }

    const seenKeys = new Set<string>();
    const seenPaths = new Set<string>();

    manifest.assets.forEach((asset, index) => {
      if (seenKeys.has(asset.key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate asset key "${asset.key}"`,
          path: ["assets", index, "key"],
        });
      }
      seenKeys.add(asset.key);

      if (seenPaths.has(asset.path)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate asset path "${asset.path}"`,
          path: ["assets", index, "path"],
        });
      }
      seenPaths.add(asset.path);

      if (asset.attributionRequired && !asset.attributionText) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "attributionText is required when attributionRequired is true",
          path: ["assets", index, "attributionText"],
        });
      }
    });
  });

export type ThemeAssetFormat = (typeof THEME_ASSET_FORMATS)[number];
export type ThemeAssetRole = (typeof THEME_ASSET_ROLES)[number];
export type AssetVerificationStatus =
  (typeof ASSET_VERIFICATION_STATUSES)[number];
export type ThemeAssetEntry = z.infer<typeof themeAssetEntrySchema>;
export type ThemeAssetManifest = z.infer<typeof themeAssetManifestSchema>;

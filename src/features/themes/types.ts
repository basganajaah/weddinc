import type { z } from "zod";
import type {
  landingThemeManifestSchema,
  sceneDefinitionSchema,
  sceneIdSchema,
  sceneNavigationConfigSchema,
  sceneRequirementSchema,
  sceneThemeManifestSchema,
  themeConfigurationSchema,
  themeEngineSchema,
  themeManifestSchema,
  themeRecordSchema,
  themeTierSchema,
} from "./schemas/theme-schema";

export type ThemeConfiguration = z.infer<typeof themeConfigurationSchema>;
export type ThemeRecord = z.infer<typeof themeRecordSchema>;

export type ThemeTier = z.infer<typeof themeTierSchema>;
export type ThemeEngine = z.infer<typeof themeEngineSchema>;
export type SceneId = z.infer<typeof sceneIdSchema>;
export type SceneRequirement = z.infer<typeof sceneRequirementSchema>;
export type SceneNavigationConfig = z.infer<typeof sceneNavigationConfigSchema>;
export type SceneDefinition = z.infer<typeof sceneDefinitionSchema>;
export type LandingThemeManifest = z.infer<typeof landingThemeManifestSchema>;
export type SceneThemeManifest = z.infer<typeof sceneThemeManifestSchema>;
export type ThemeManifest = z.infer<typeof themeManifestSchema>;

export type ResolvedThemeEngine =
  | {
      engine: "landing";
      tier: "free";
      manifest: LandingThemeManifest;
      isFallback: false;
    }
  | {
      engine: "scene";
      tier: "custom";
      manifest: SceneThemeManifest;
      isFallback: false;
    }
  | {
      engine: "landing";
      tier: "free";
      manifest: null;
      isFallback: true;
      fallbackRenderer: "generic";
    };

export type ThemeManifestConsistencyResult = {
  isConsistent: boolean;
  missingManifestSlugs: string[];
};

export type ThemeOptionsResult =
  | { status: "success"; themes: ThemeRecord[] }
  | { status: "error" };

export type ActiveThemeCheck =
  | { status: "active" }
  | { status: "unavailable" }
  | { status: "error" };

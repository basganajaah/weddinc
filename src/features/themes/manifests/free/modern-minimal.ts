import { landingThemeManifestSchema } from "../../schemas/theme-schema";
import type { LandingThemeManifest } from "../../types";

export const modernMinimalManifest: LandingThemeManifest =
  landingThemeManifestSchema.parse({
    slug: "modern-minimal",
    tier: "free",
    engine: "landing",
    displayName: "Modern Minimal",
    manifestVersion: 1,
    ornamentSet: "none",
  });

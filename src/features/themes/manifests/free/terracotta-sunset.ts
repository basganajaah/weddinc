import { landingThemeManifestSchema } from "../../schemas/theme-schema";
import type { LandingThemeManifest } from "../../types";

export const terracottaSunsetManifest: LandingThemeManifest =
  landingThemeManifestSchema.parse({
    slug: "terracotta-sunset",
    tier: "free",
    engine: "landing",
    displayName: "Terracotta Sunset",
    manifestVersion: 1,
    ornamentSet: "terracotta",
  });
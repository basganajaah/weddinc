import { landingThemeManifestSchema } from "../../schemas/theme-schema";
import type { LandingThemeManifest } from "../../types";

export const classicEleganceManifest: LandingThemeManifest =
  landingThemeManifestSchema.parse({
    slug: "classic-elegance",
    tier: "free",
    engine: "landing",
    displayName: "Classic Elegance",
    manifestVersion: 1,
    ornamentSet: "classic",
  });

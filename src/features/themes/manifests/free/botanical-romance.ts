import { landingThemeManifestSchema } from "../../schemas/theme-schema";
import type { LandingThemeManifest } from "../../types";

export const botanicalRomanceManifest: LandingThemeManifest =
  landingThemeManifestSchema.parse({
    slug: "botanical-romance",
    tier: "free",
    engine: "landing",
    displayName: "Botanical Romance",
    manifestVersion: 1,
    ornamentSet: "botanical",
  });

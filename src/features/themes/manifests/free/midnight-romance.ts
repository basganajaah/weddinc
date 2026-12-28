import { landingThemeManifestSchema } from "../../schemas/theme-schema";
import type { LandingThemeManifest } from "../../types";

export const midnightRomanceManifest: LandingThemeManifest =
  landingThemeManifestSchema.parse({
    slug: "midnight-romance",
    tier: "free",
    engine: "landing",
    displayName: "Midnight Romance",
    manifestVersion: 1,
    ornamentSet: "midnight",
  });
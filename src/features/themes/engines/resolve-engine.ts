import { getThemeManifest } from "../manifests";
import type { ResolvedThemeEngine } from "../types";

export function resolveEngine(
  slug: string | null | undefined,
): ResolvedThemeEngine {
  const manifest = getThemeManifest(slug);

  if (!manifest) {
    return {
      engine: "landing",
      tier: "free",
      manifest: null,
      isFallback: true,
      fallbackRenderer: "generic",
    };
  }

  if (manifest.engine === "scene") {
    return {
      engine: "scene",
      tier: manifest.tier,
      manifest,
      isFallback: false,
    };
  }

  return {
    engine: "landing",
    tier: manifest.tier,
    manifest,
    isFallback: false,
  };
}

import { getThemeManifest } from "@/features/themes/manifests";
import type { ThemeEngine, ThemeTier } from "@/features/themes/types";

export type MarketingThemeSlug =
  | "modern-minimal"
  | "classic-elegance"
  | "botanical-romance"
  | "watercolor-voyage";

export type MarketingTheme = {
  slug: MarketingThemeSlug;
  displayName: string;
  description: string;
  tier: ThemeTier;
  engine: ThemeEngine;
  tierLabel: string;
  engineLabel: string;
  liveUrl: string | null;
};

const THEME_ORDER: readonly MarketingThemeSlug[] = [
  "modern-minimal",
  "classic-elegance",
  "botanical-romance",
  "watercolor-voyage",
];

/**
 * Descriptions mirror the seed/source metadata for each theme. Display name,
 * tier and engine come from the source-controlled theme manifests so the
 * marketing page cannot drift from the theme registry.
 */
const THEME_DESCRIPTIONS: Record<MarketingThemeSlug, string> = {
  "modern-minimal":
    "A calm editorial invitation with generous whitespace and restrained details.",
  "classic-elegance":
    "A formal, centered invitation with timeless typography and warm accents.",
  "botanical-romance":
    "A soft, nature-inspired invitation with an organic, romantic composition.",
  "watercolor-voyage":
    "An immersive, watercolor stationery invitation arranged as a guided scene experience.",
};

/**
 * The only publicly reachable invitation route in the repository is the
 * published Watercolor Voyage invitation. No demo route exists yet, so only
 * this theme links to a live example.
 */
const THEME_LIVE_URLS: Partial<Record<MarketingThemeSlug, string>> = {
  "watercolor-voyage": "/invitation/jhidan-restiani",
};

function getTierLabel(tier: ThemeTier): string {
  return tier === "free" ? "Free theme" : "Custom theme";
}

function getEngineLabel(engine: ThemeEngine): string {
  return engine === "scene" ? "Scene experience" : "Scroll invitation";
}

function buildMarketingThemes(): readonly MarketingTheme[] {
  return THEME_ORDER.map((slug) => {
    const manifest = getThemeManifest(slug);

    if (!manifest) {
      throw new Error(
        `Marketing theme "${slug}" is missing from the theme manifest registry.`,
      );
    }

    return {
      slug,
      displayName: manifest.displayName,
      description: THEME_DESCRIPTIONS[slug],
      tier: manifest.tier,
      engine: manifest.engine,
      tierLabel: getTierLabel(manifest.tier),
      engineLabel: getEngineLabel(manifest.engine),
      liveUrl: THEME_LIVE_URLS[slug] ?? null,
    };
  });
}

export const marketingThemes: readonly MarketingTheme[] =
  buildMarketingThemes();

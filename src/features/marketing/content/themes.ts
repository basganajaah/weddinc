import { getThemeManifest } from "@/features/themes/manifests";
import type { ThemeEngine, ThemeTier } from "@/features/themes/types";
import { DEMO_INVITATION_PATHS } from "./demo-invitation";

export type MarketingThemeSlug =
  | "modern-minimal"
  | "classic-elegance"
  | "botanical-romance"
  | "terracotta-sunset"
  | "midnight-romance"
  | "watercolor-voyage";

export type MarketingTheme = {
  slug: MarketingThemeSlug;
  displayName: string;
  description: string;
  engine: ThemeEngine;
  tier: ThemeTier;
  engineLabel: string;
  tierLabel: string;
  badgeLabel: string;
  /** Published invitation path for "Open the live demo", when available. */
  liveUrl: string | null;
};

function themeEngineLabel(engine: ThemeEngine): string {
  return engine === "scene" ? "Scene experience" : "Scroll landing";
}

function themeTierLabel(tier: ThemeTier): string {
  return tier === "custom" ? "Custom tier" : "Free tier";
}

const THEME_ORDER: readonly MarketingThemeSlug[] = [
  "modern-minimal",
  "classic-elegance",
  "botanical-romance",
  "terracotta-sunset",
  "midnight-romance",
  "watercolor-voyage",
];

const THEME_COPY: Record<
  MarketingThemeSlug,
  Readonly<{ description: string; badgeLabel?: string }>
> = {
  "modern-minimal": {
    description:
      "Calm editorial layout with generous whitespace and restrained typography.",
  },
  "classic-elegance": {
    description:
      "Formal, centered stationery with warm serif type and timeless filigree details.",
  },
  "botanical-romance": {
    description:
      "Soft garden palette with organic shapes and romantic botanical accents.",
  },
  "terracotta-sunset": {
    description:
      "Mediterranean warmth with terracotta, sand, and olive tones in an editorial layout.",
  },
  "midnight-romance": {
    description:
      "Dark luxury with midnight navy, champagne gold, and celestial accents.",
  },
  "watercolor-voyage": {
    description:
      "Immersive scene-based journey with watercolor artwork and guided navigation.",
    badgeLabel: "Scene experience",
  },
};

const THEME_LIVE_URLS: Record<MarketingThemeSlug, string> =
  DEMO_INVITATION_PATHS;

function buildMarketingThemes(): readonly MarketingTheme[] {
  return THEME_ORDER.map((slug) => {
    const manifest = getThemeManifest(slug);

    if (!manifest) {
      throw new Error(`Missing marketing theme manifest for "${slug}".`);
    }

    const copy = THEME_COPY[slug];
    const badgeLabel =
      copy.badgeLabel ?? (manifest.tier === "custom" ? "Custom look" : "Free look");

    return {
      slug,
      displayName: manifest.displayName,
      description: copy.description,
      engine: manifest.engine,
      tier: manifest.tier,
      engineLabel: themeEngineLabel(manifest.engine),
      tierLabel: themeTierLabel(manifest.tier),
      badgeLabel,
      liveUrl: THEME_LIVE_URLS[slug] ?? null,
    };
  });
}

export const marketingThemes: readonly MarketingTheme[] =
  buildMarketingThemes();
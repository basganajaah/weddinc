import type { AppLocale } from "@/lib/i18n/locale";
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

function themeEngineLabel(engine: ThemeEngine, locale: AppLocale): string {
  if (locale === "en") {
    return engine === "scene" ? "Scene experience" : "Scroll landing";
  }
  return engine === "scene" ? "Scene Experience" : "Scroll Landing";
}

function themeTierLabel(tier: ThemeTier, locale: AppLocale): string {
  if (locale === "en") {
    return tier === "custom" ? "Signature" : "Curated";
  }
  return tier === "custom" ? "Signature" : "Kurasi";
}

const THEME_ORDER: readonly MarketingThemeSlug[] = [
  "modern-minimal",
  "classic-elegance",
  "botanical-romance",
  "terracotta-sunset",
  "midnight-romance",
  "watercolor-voyage",
];

const THEME_COPY_EN: Record<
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
      "Mediterranean warmth with terracotta, sand, and warm sunset horizon motifs.",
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

const THEME_COPY_ID: Record<
  MarketingThemeSlug,
  Readonly<{ description: string; badgeLabel?: string }>
> = {
  "modern-minimal": {
    description:
      "Tata letak editorial yang tenang dengan ruang lapang dan tipografi presisi.",
  },
  "classic-elegance": {
    description:
      "Gaya stationery formal simetris dengan serif hangat dan ornamen ukiran klasik.",
  },
  "botanical-romance": {
    description:
      "Palet taman lembut dengan siluet lengkung organik dan aksen ranting botani.",
  },
  "terracotta-sunset": {
    description:
      "Nuansa hangat Mediterania berpadu warna terakota, pasir, dan motif matahari senja.",
  },
  "midnight-romance": {
    description:
      "Kemewahan malam dalam biru tengah malam, emas sampanye, dan ornamen bulan bintang.",
  },
  "watercolor-voyage": {
    description:
      "Perjalanan imersif antar-scene dengan ilustrasi cat air dan navigasi terarah.",
    badgeLabel: "Scene Experience",
  },
};

const THEME_LIVE_URLS: Record<MarketingThemeSlug, string> =
  DEMO_INVITATION_PATHS;

export function getMarketingThemes(
  locale: AppLocale,
): readonly MarketingTheme[] {
  const copyMap = locale === "en" ? THEME_COPY_EN : THEME_COPY_ID;

  return THEME_ORDER.map((slug) => {
    const manifest = getThemeManifest(slug);

    if (!manifest) {
      throw new Error(`Missing marketing theme manifest for "${slug}".`);
    }

    const copy = copyMap[slug];
    const badgeLabel =
      copy.badgeLabel ??
      (manifest.tier === "custom" ? "Signature" : locale === "en" ? "Curated" : "Kurasi");

    return {
      slug,
      displayName: manifest.displayName,
      description: copy.description,
      engine: manifest.engine,
      tier: manifest.tier,
      engineLabel: themeEngineLabel(manifest.engine, locale),
      tierLabel: themeTierLabel(manifest.tier, locale),
      badgeLabel,
      liveUrl: THEME_LIVE_URLS[slug] ?? null,
    };
  });
}

export const marketingThemes: readonly MarketingTheme[] =
  getMarketingThemes("id");

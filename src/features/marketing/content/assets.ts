import { resolveThemeAsset } from "@/features/themes/assets/asset-loader";
import { watercolorVoyageAssetManifest } from "@/features/themes/custom/watercolor-voyage/assets-manifest";

function getWatercolorAsset(key: string) {
  const asset = resolveThemeAsset(watercolorVoyageAssetManifest, key);

  if (!asset) {
    throw new Error(
      `Watercolor Voyage asset "${key}" is missing from the asset manifest.`,
    );
  }

  return asset;
}

/**
 * Static, licensed-by-source artwork used by the marketing previews.
 * These resolve to files under `public/themes/watercolor-voyage/` and never
 * touch Supabase Storage or customer-uploaded media.
 */
export const watercolorAssets = {
  alpineLakeDesktop: getWatercolorAsset("alpine-lake-desktop"),
  alpineLakePortrait: getWatercolorAsset("alpine-lake-portrait"),
  valleyMist: getWatercolorAsset("valley-mist"),
  closedEnvelope: getWatercolorAsset("closed-ivory-envelope"),
  openEnvelope: getWatercolorAsset("open-cream-envelope"),
  waxSeal: getWatercolorAsset("champagne-wax-seal"),
  ribbon: getWatercolorAsset("silk-envelope-ribbon"),
  swallow: getWatercolorAsset("swallow-turning"),
  butterfly: getWatercolorAsset("butterfly-pearl"),
  roses: getWatercolorAsset("ivory-roses-upper-left"),
  rosebuds: getWatercolorAsset("rosebuds-lower-right"),
  meadowPosy: getWatercolorAsset("meadow-posy"),
  clock: getWatercolorAsset("watercolor-clock-ornament"),
  floralFrame: getWatercolorAsset("delicate-floral-frame"),
  boat: getWatercolorAsset("the-lake-crossing"),
  wave: getWatercolorAsset("sea-glass-breaker"),
};

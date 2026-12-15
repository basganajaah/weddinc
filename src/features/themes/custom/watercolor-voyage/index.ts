"use client";

import { resolveThemeAsset } from "../../assets/asset-loader";
import type { SceneComponentMap } from "../../engines/scene/scene-types";
import { watercolorVoyageAssetManifest } from "./assets-manifest";
import { ClosingScene } from "./scenes/closing-scene";
import { CoupleScene } from "./scenes/couple-scene";
import { EventsScene } from "./scenes/events-scene";
import { GalleryScene } from "./scenes/gallery-scene";
import { GiftScene } from "./scenes/gift-scene";
import { MusicScene } from "./scenes/music-scene";
import { OpeningScene } from "./scenes/opening-scene";
import { QuranVerseScene } from "./scenes/quran-verse-scene";
import { RsvpScene } from "./scenes/rsvp-scene";
import { VenueScene } from "./scenes/venue-scene";
import { WishesScene } from "./scenes/wishes-scene";

/**
 * Watercolor Voyage custom scene component map.
 * Registers all eleven scenes (including separate Wedding Date & Countdown
 * and Wedding Venue & Location scenes).
 */
export const watercolorVoyageSceneComponents: SceneComponentMap = Object.freeze(
  {
    "wv-opening": OpeningScene,
    "wv-quran-verse": QuranVerseScene,
    "wv-couple": CoupleScene,
    "wv-events": EventsScene,
    "wv-venue": VenueScene,
    "wv-music": MusicScene,
    "wv-rsvp": RsvpScene,
    "wv-gallery": GalleryScene,
    "wv-wishes": WishesScene,
    "wv-gift": GiftScene,
    "wv-closing": ClosingScene,
  },
);

export function getWatercolorVoyageAssetUrl(assetKey: string): string | null {
  return (
    resolveThemeAsset(watercolorVoyageAssetManifest, assetKey)?.url ?? null
  );
}

export { watercolorVoyageAssetManifest };

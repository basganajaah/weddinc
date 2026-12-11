"use client";

import type { ThemeAssetManifest } from "../../assets/asset-schema";
import {
  watercolorVoyageAssetManifest,
  watercolorVoyageSceneComponents,
} from "../../custom/watercolor-voyage";
import type { SceneComponentMap } from "./scene-types";

export type RegisteredSceneThemeBundle = {
  sceneComponents: SceneComponentMap;
  assetManifest: ThemeAssetManifest;
};

const sceneThemeBundles: Readonly<Record<string, RegisteredSceneThemeBundle>> =
  Object.freeze({
    "watercolor-voyage": {
      sceneComponents: watercolorVoyageSceneComponents,
      assetManifest: watercolorVoyageAssetManifest,
    },
  });

export function getRegisteredSceneThemeBundle(
  slug: string,
): RegisteredSceneThemeBundle | null {
  return Object.hasOwn(sceneThemeBundles, slug)
    ? sceneThemeBundles[slug]
    : null;
}

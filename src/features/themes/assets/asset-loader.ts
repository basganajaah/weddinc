import type { SceneDefinition } from "../types";
import type { ThemeAssetEntry, ThemeAssetManifest } from "./asset-schema";

export type ResolvedThemeAsset = {
  url: string;
  entry: ThemeAssetEntry;
};

export type ScenePreloadPlan = {
  activeUrls: string[];
  nextUrls: string[];
  allUrls: string[];
};

export type AssetVerificationSummary = {
  totalCount: number;
  verifiedCount: number;
  placeholderCount: number;
  unresolvedCount: number;
  isReleaseReady: boolean;
};

const preloadedUrls = new Set<string>();

export function resolveThemeAsset(
  manifest: ThemeAssetManifest,
  assetKey: string,
): ResolvedThemeAsset | null {
  const entry = manifest.assets.find((item) => item.key === assetKey);
  if (!entry) {
    return null;
  }

  return {
    url: `${manifest.basePath}/${entry.path}`,
    entry,
  };
}

export function getSceneAssetUrls(
  manifest: ThemeAssetManifest,
  assetKeys: readonly string[],
): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();

  for (const key of assetKeys) {
    const resolved = resolveThemeAsset(manifest, key);
    if (resolved && !seen.has(resolved.url)) {
      seen.add(resolved.url);
      urls.push(resolved.url);
    }
  }

  return urls;
}

export function getActiveAndNextSceneAssetUrls(
  manifest: ThemeAssetManifest,
  scenes: readonly Pick<SceneDefinition, "assets">[],
  activeIndex: number,
): ScenePreloadPlan {
  if (scenes.length === 0 || activeIndex < 0 || activeIndex >= scenes.length) {
    return { activeUrls: [], nextUrls: [], allUrls: [] };
  }

  const activeScene = scenes[activeIndex];
  const nextScene = scenes[activeIndex + 1];

  const activeUrls = getSceneAssetUrls(manifest, activeScene?.assets ?? []);
  const nextUrls = getSceneAssetUrls(manifest, nextScene?.assets ?? []);

  const allUrls = Array.from(new Set([...activeUrls, ...nextUrls]));
  return { activeUrls, nextUrls, allUrls };
}

export function preloadThemeAssetUrls(
  urls: readonly string[],
  signal?: AbortSignal,
): Promise<void> {
  if (typeof window === "undefined" || typeof Image === "undefined") {
    return Promise.resolve();
  }

  if (signal?.aborted) {
    return Promise.resolve();
  }

  const pendingUrls = urls.filter((url) => !preloadedUrls.has(url));
  if (pendingUrls.length === 0) {
    return Promise.resolve();
  }

  const tasks = pendingUrls.map(
    (url) =>
      new Promise<void>((resolve) => {
        if (signal?.aborted) {
          resolve();
          return;
        }

        const img = new Image();
        img.decoding = "async";

        const finish = () => {
          signal?.removeEventListener("abort", handleAbort);
          resolve();
        };

        const handleAbort = () => {
          img.src = "";
          finish();
        };

        img.onload = () => {
          preloadedUrls.add(url);
          finish();
        };
        img.onerror = () => {
          finish();
        };

        signal?.addEventListener("abort", handleAbort, { once: true });
        img.src = url;
      }),
  );

  return Promise.all(tasks).then(() => undefined);
}

export function summarizeAssetManifestVerification(
  manifest: ThemeAssetManifest,
): AssetVerificationSummary {
  let verifiedCount = 0;
  let placeholderCount = 0;
  let unresolvedCount = 0;

  for (const asset of manifest.assets) {
    if (asset.verificationStatus === "verified") {
      verifiedCount += 1;
    } else if (asset.verificationStatus === "placeholder") {
      placeholderCount += 1;
    } else {
      unresolvedCount += 1;
    }
  }

  return {
    totalCount: manifest.assets.length,
    verifiedCount,
    placeholderCount,
    unresolvedCount,
    isReleaseReady:
      manifest.assets.length > 0 &&
      placeholderCount === 0 &&
      unresolvedCount === 0,
  };
}

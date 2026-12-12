"use client";

import { resolveThemeAsset } from "../../../assets/asset-loader";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";

type BackdropTone = "opening" | "soft" | "serene" | "closing";

type SceneBackdropProps = {
  tone?: BackdropTone;
};

function getAsset(key: string) {
  return resolveThemeAsset(watercolorVoyageAssetManifest, key);
}

/**
 * Persistent responsive Alpine Lake First Light backdrop shared across all
 * Watercolor Voyage scenes. Uses desktop landscape artwork (`>= 768px`) and
 * portrait recomposition (`< 768px`) with scene-tuned translucent parchment
 * veils so text remains crisp and the landscape journey stays unbroken.
 *
 * Note: `valley-mist.webp` is reserved exclusively for the `cloud-curtain`
 * transition overlay in `SceneHost` and is never rendered persistently here.
 */
export function SceneBackdrop({ tone = "soft" }: SceneBackdropProps) {
  const desktopBg = getAsset("alpine-lake-desktop");
  const portraitBg = getAsset("alpine-lake-portrait");

  const veilClass =
    tone === "opening"
      ? styles.backdropVeilOpening
      : tone === "serene"
        ? styles.backdropVeilSerene
        : tone === "closing"
          ? styles.backdropVeilClosing
          : styles.backdropVeilSoft;

  if (!desktopBg && !portraitBg) {
    return null;
  }

  return (
    <div aria-hidden="true" className={styles.backdropLayer}>
      <picture>
        {desktopBg && (
          <source media="(min-width: 768px)" srcSet={desktopBg.url} />
        )}
        <img
          alt=""
          className={styles.backdropImage}
          src={portraitBg?.url ?? desktopBg?.url ?? ""}
        />
      </picture>
      <div className={veilClass} />
    </div>
  );
}

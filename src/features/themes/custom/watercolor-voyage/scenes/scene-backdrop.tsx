"use client";

import Image from "next/image";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";

type BackdropTone = "opening" | "soft" | "serene" | "closing";

type SceneBackdropProps = {
  tone?: BackdropTone;
  withMist?: boolean;
  mistPosition?: "top" | "bottom";
};

function getAsset(key: string) {
  return resolveThemeAsset(watercolorVoyageAssetManifest, key);
}

/**
 * Persistent responsive Alpine Lake First Light backdrop shared across all
 * Watercolor Voyage scenes. Uses desktop landscape artwork (`>= 768px`) and
 * portrait recomposition (`< 768px`) with scene-tuned translucent parchment
 * veils so text remains crisp and the landscape journey stays unbroken.
 */
export function SceneBackdrop({
  tone = "soft",
  withMist = false,
  mistPosition = "bottom",
}: SceneBackdropProps) {
  const desktopBg = getAsset("alpine-lake-desktop");
  const portraitBg = getAsset("alpine-lake-portrait");
  const mist = withMist ? getAsset("valley-mist") : null;

  const veilClass =
    tone === "opening"
      ? styles.backdropVeilOpening
      : tone === "serene"
        ? styles.backdropVeilSerene
        : tone === "closing"
          ? styles.backdropVeilClosing
          : styles.backdropVeilSoft;

  return (
    <>
      {(desktopBg || portraitBg) && (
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
      )}

      {mist && (
        <Image
          alt=""
          aria-hidden="true"
          className={
            mistPosition === "top" ? styles.mistLayerTop : styles.mistLayer
          }
          height={mist.entry.height}
          src={mist.url}
          unoptimized
          width={mist.entry.width}
        />
      )}
    </>
  );
}


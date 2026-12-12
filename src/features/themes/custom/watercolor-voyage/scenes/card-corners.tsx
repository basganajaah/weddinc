"use client";

import Image from "next/image";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";

/**
 * Reusable watercolor stationery corner accents attached to a `.cardDecorated`
 * container: ivory roses anchored top-left, rosebuds anchored bottom-right.
 * Purely decorative (`aria-hidden`, `pointer-events: none`, behind card text).
 */
export function WatercolorCardCorners() {
  const ivoryRoses = resolveThemeAsset(
    watercolorVoyageAssetManifest,
    "ivory-roses-upper-left",
  );
  const rosebuds = resolveThemeAsset(
    watercolorVoyageAssetManifest,
    "rosebuds-lower-right",
  );

  return (
    <>
      {ivoryRoses && (
        <Image
          alt=""
          aria-hidden="true"
          className={`${styles.cardCornerFloral} ${styles.cardCornerTopLeft}`}
          height={ivoryRoses.entry.height}
          src={ivoryRoses.url}
          unoptimized
          width={ivoryRoses.entry.width}
        />
      )}
      {rosebuds && (
        <Image
          alt=""
          aria-hidden="true"
          className={`${styles.cardCornerFloral} ${styles.cardCornerBottomRight}`}
          height={rosebuds.entry.height}
          src={rosebuds.url}
          unoptimized
          width={rosebuds.entry.width}
        />
      )}
    </>
  );
}

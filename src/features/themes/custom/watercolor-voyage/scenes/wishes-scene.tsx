"use client";

import Image from "next/image";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import type { SceneComponentProps } from "../../../engines/scene/scene-types";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";
import { SceneBackdrop } from "./scene-backdrop";

function getAsset(key: string) {
  return resolveThemeAsset(watercolorVoyageAssetManifest, key);
}

export function WishesScene({
  wishesContent,
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const separator = getAsset("thin-ornamental-separator");
  const butterfly = getAsset("butterfly-pearl");
  const blushSeal = getAsset("blush-botanical-wax-seal");

  return (
    <div className={styles.scene}>
      <SceneBackdrop mistPosition="bottom" tone="soft" withMist />

      {butterfly && (
        <Image
          alt=""
          aria-hidden="true"
          className={styles.butterflyAccent}
          height={butterfly.entry.height}
          src={butterfly.url}
          unoptimized
          width={butterfly.entry.width}
        />
      )}

      <div className={`${styles.content} ${styles.contentNarrow}`}>
        <div className={styles.card}>
          {blushSeal && (
            <Image
              alt=""
              aria-hidden="true"
              className={styles.stationerySealAccent}
              height={blushSeal.entry.height}
              src={blushSeal.url}
              unoptimized
              width={blushSeal.entry.width}
            />
          )}
          <p className={styles.eyebrow} ref={registerSlot("eyebrow")}>
            Wishes &amp; Blessings
          </p>

          <h2
            className={styles.heading}
            id={headingId}
            ref={(el) => {
              headingRef(el);
              registerSlot("title")(el);
            }}
            tabIndex={-1}
          >
            Warm Wishes
          </h2>

          {separator && (
            <div
              aria-hidden="true"
              className={styles.separatorWrap}
              ref={registerSlot("divider")}
            >
              <Image
                alt=""
                className={styles.separatorImage}
                height={separator.entry.height}
                src={separator.url}
                unoptimized
                width={separator.entry.width}
              />
            </div>
          )}

          <div className={styles.slotSurface} ref={registerSlot("wishes")}>
            {wishesContent ? (
              wishesContent
            ) : (
              <p className={styles.subheading}>
                Wishes are currently unavailable for this invitation.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

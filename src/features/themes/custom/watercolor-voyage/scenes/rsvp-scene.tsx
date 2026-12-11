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

export function RsvpScene({
  rsvpContent,
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const separator = getAsset("thin-ornamental-separator");
  const swallow = getAsset("swallow-turning");

  return (
    <div className={styles.scene}>
      <SceneBackdrop mistPosition="bottom" tone="soft" withMist />

      {swallow && (
        <Image
          alt=""
          aria-hidden="true"
          className={styles.swallowAccent}
          height={swallow.entry.height}
          src={swallow.url}
          unoptimized
          width={swallow.entry.width}
        />
      )}

      <div className={`${styles.content} ${styles.contentNarrow}`}>
        <div className={styles.card}>
          <p className={styles.eyebrow} ref={registerSlot("eyebrow")}>
            RSVP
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
            Confirm Attendance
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

          <div className={styles.slotSurface} ref={registerSlot("form")}>
            {rsvpContent ? (
              rsvpContent
            ) : (
              <p className={styles.subheading}>
                RSVP is currently unavailable for this invitation.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

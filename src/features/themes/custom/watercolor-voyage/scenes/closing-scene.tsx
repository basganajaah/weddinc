"use client";

import Image from "next/image";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import { getThemeClosingStatement } from "../../../content/closing-statements";
import type { SceneComponentProps } from "../../../engines/scene/scene-types";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";
import { SceneBackdrop } from "./scene-backdrop";

function getAsset(key: string) {
  return resolveThemeAsset(watercolorVoyageAssetManifest, key);
}

export function ClosingScene({
  invitation,
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const wave = getAsset("sea-glass-breaker");
  const boat = getAsset("the-lake-crossing");
  const swallow = getAsset("swallow-turning");
  const flourish = getAsset("voyage-flourish");
  const separator = getAsset("thin-ornamental-separator");

  const closingStatement = getThemeClosingStatement("watercolor-voyage");
  const groomName = invitation.couple?.groom_name?.trim() || null;
  const brideName = invitation.couple?.bride_name?.trim() || null;

  return (
    <div className={styles.scene}>
      <SceneBackdrop tone="closing" />

      {wave && (
        <Image
          alt=""
          aria-hidden="true"
          className={styles.seaWaveLayer}
          height={wave.entry.height}
          src={wave.url}
          unoptimized
          width={wave.entry.width}
        />
      )}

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
          {boat && (
            <Image
              alt=""
              aria-hidden="true"
              className={styles.voyageIllustration}
              height={boat.entry.height}
              ref={registerSlot("voyage")}
              src={boat.url}
              unoptimized
              width={boat.entry.width}
            />
          )}

          <p className={styles.eyebrow} ref={registerSlot("eyebrow")}>
            {closingStatement.eyebrow}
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
            {closingStatement.heading}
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

          <p className={styles.closingBody} ref={registerSlot("body")}>
            {closingStatement.body}
          </p>

          {groomName && brideName ? (
            <div
              className={`${styles.coupleStack} ${styles.coupleStackCompact}`}
              ref={registerSlot("signoff")}
            >
              <span className={styles.coupleStackName}>{groomName}</span>
              <span aria-hidden="true" className={styles.coupleStackAmpersand}>
                &amp;
              </span>
              <span className={styles.coupleStackName}>{brideName}</span>
            </div>
          ) : (
            <p className={styles.subheading} ref={registerSlot("signoff")}>
              {invitation.title}
            </p>
          )}

          {flourish && (
            <Image
              alt=""
              aria-hidden="true"
              className={styles.flourishImage}
              height={flourish.entry.height}
              src={flourish.url}
              unoptimized
              width={flourish.entry.width}
            />
          )}
        </div>
      </div>
    </div>
  );
}

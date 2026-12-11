"use client";

import Image from "next/image";
import { SHARED_QURAN_VERSE } from "@/features/public-invitations/content/quran-verse";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import type { SceneComponentProps } from "../../../engines/scene/scene-types";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";
import { SceneBackdrop } from "./scene-backdrop";

function getAsset(key: string) {
  return resolveThemeAsset(watercolorVoyageAssetManifest, key);
}

export function QuranVerseScene({
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const separator = getAsset("thin-ornamental-separator");
  const flourish = getAsset("voyage-flourish");
  const swallow = getAsset("swallow-turning");
  const cornerFrame = getAsset("four-corner-botanical-frame");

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
        <div className={`${styles.card} ${styles.cardFramed}`}>
          {cornerFrame && (
            <Image
              alt=""
              aria-hidden="true"
              className={styles.cardFrameOverlay}
              height={cornerFrame.entry.height}
              src={cornerFrame.url}
              unoptimized
              width={cornerFrame.entry.width}
            />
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

          <p className={styles.eyebrow} ref={registerSlot("eyebrow")}>
            Sacred Reflection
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
            {SHARED_QURAN_VERSE.reference}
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

          <blockquote
            className={styles.quranArabic}
            dir="rtl"
            lang="ar"
            ref={registerSlot("arabic")}
          >
            {SHARED_QURAN_VERSE.arabic}
          </blockquote>

          <p
            className={styles.quranTranslation}
            lang="id"
            ref={registerSlot("translation")}
          >
            &ldquo;{SHARED_QURAN_VERSE.translationId}&rdquo;
          </p>

          <p className={styles.quranSource}>
            {SHARED_QURAN_VERSE.reference} &middot;{" "}
            {SHARED_QURAN_VERSE.translationSource}
          </p>
        </div>
      </div>
    </div>
  );
}

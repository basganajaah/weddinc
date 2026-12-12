"use client";

import Image from "next/image";
import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "@/features/public-invitations/i18n/invitation-translations";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import type { SceneComponentProps } from "../../../engines/scene/scene-types";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";
import { WatercolorCardCorners } from "./card-corners";
import { SceneBackdrop } from "./scene-backdrop";

function getAsset(key: string) {
  return resolveThemeAsset(watercolorVoyageAssetManifest, key);
}

export function RsvpScene({
  invitation,
  rsvpContent,
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const swallow = getAsset("swallow-turning");
  const language = resolveInvitationLanguage(invitation.settings?.language);
  const t = getInvitationTranslations(language);

  return (
    <div className={styles.scene}>
      <SceneBackdrop tone="soft" />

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
        <div className={`${styles.card} ${styles.cardDecorated}`}>
          <WatercolorCardCorners />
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
            {t.rsvp.heading}
          </h2>

          <div
            aria-hidden="true"
            className={styles.separatorWrap}
            ref={registerSlot("divider")}
          >
            <span className={styles.separatorLine} />
          </div>

          <div className={styles.slotSurface} ref={registerSlot("form")}>
            {rsvpContent ? (
              rsvpContent
            ) : (
              <p className={styles.subheading}>{t.rsvp.unavailable}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

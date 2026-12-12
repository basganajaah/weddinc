"use client";

import Image from "next/image";
import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "@/features/public-invitations/i18n/invitation-translations";
import { PublicWishesCarousel } from "@/features/wishes/components/public-wishes-carousel";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import type { SceneComponentProps } from "../../../engines/scene/scene-types";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";
import { WatercolorCardCorners } from "./card-corners";
import { SceneBackdrop } from "./scene-backdrop";

function getAsset(key: string) {
  return resolveThemeAsset(watercolorVoyageAssetManifest, key);
}

export function WishesScene({
  invitation,
  mode,
  wishesContent,
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const butterfly = getAsset("butterfly-pearl");
  const blushSeal = getAsset("blush-botanical-wax-seal");
  const language = resolveInvitationLanguage(invitation.settings?.language);
  const t = getInvitationTranslations(language);

  return (
    <div className={styles.scene}>
      <SceneBackdrop tone="soft" />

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

      <div
        className={`${styles.content} ${styles.contentNarrow} ${styles.wishesContent}`}
      >
        <div className={`${styles.card} ${styles.wishesCard} ${styles.cardDecorated}`}>
          <WatercolorCardCorners />
          {blushSeal && (
            <Image
              alt=""
              aria-hidden="true"
              className={`${styles.stationerySealAccent} ${styles.wishesSealAccent}`}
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
            {t.wishes.heading}
          </h2>

          <div
            aria-hidden="true"
            className={styles.separatorWrap}
            ref={registerSlot("divider")}
          >
            <span className={styles.separatorLine} />
          </div>

          <div className={styles.slotSurface} ref={registerSlot("wishes")}>
            {mode !== "public" && invitation.wishes.length > 0 && (
              <div className="mb-3">
                <PublicWishesCarousel
                  language={language}
                  wishes={invitation.wishes}
                />
              </div>
            )}
            {wishesContent ? (
              wishesContent
            ) : (
              <p className={styles.subheading}>{t.wishes.unavailable}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

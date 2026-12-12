"use client";

import Image from "next/image";
import { CopyAccountButton } from "@/features/public-invitations/components/copy-account-button";
import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "@/features/public-invitations/i18n/invitation-translations";
import { resolveGiftCardPreset } from "@/features/public-invitations/utils/gift-card-presets";
import { parseVisibleGiftInformation } from "@/features/public-invitations/utils/invitation-formatters";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import type { SceneComponentProps } from "../../../engines/scene/scene-types";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";
import { WatercolorCardCorners } from "./card-corners";
import { SceneBackdrop } from "./scene-backdrop";

function getAsset(key: string) {
  return resolveThemeAsset(watercolorVoyageAssetManifest, key);
}

export function GiftScene({
  invitation,
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const envelope = getAsset("open-cream-envelope");
  const blushSeal = getAsset("blush-botanical-wax-seal");
  const meadow = getAsset("meadow-posy");

  const language = resolveInvitationLanguage(invitation.settings?.language);
  const t = getInvitationTranslations(language);
  const gift = parseVisibleGiftInformation(invitation.settings);
  const hasCompleteAccount = Boolean(
    gift?.bank_name && gift?.account_holder && gift?.account_number,
  );

  return (
    <div className={styles.scene}>
      <SceneBackdrop tone="soft" />

      {meadow && (
        <Image
          alt=""
          aria-hidden="true"
          className={styles.meadowAccent}
          height={meadow.entry.height}
          src={meadow.url}
          unoptimized
          width={meadow.entry.width}
        />
      )}

      <div className={`${styles.content} ${styles.contentNarrow}`}>
        <div className={`${styles.card} ${styles.cardDecorated}`}>
          <WatercolorCardCorners />
          {envelope && (
            <div aria-hidden="true" className={styles.giftEnvelopeWrap}>
              <Image
                alt=""
                className={styles.giftEnvelopeAccent}
                height={envelope.entry.height}
                src={envelope.url}
                unoptimized
                width={envelope.entry.width}
              />
              {blushSeal && (
                <Image
                  alt=""
                  className={styles.giftWaxSealAccent}
                  height={blushSeal.entry.height}
                  src={blushSeal.url}
                  unoptimized
                  width={blushSeal.entry.width}
                />
              )}
            </div>
          )}

          <p className={styles.eyebrow} ref={registerSlot("eyebrow")}>
            Wedding Gift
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
            {t.gift.heading}
          </h2>

          <div
            aria-hidden="true"
            className={styles.separatorWrap}
            ref={registerSlot("divider")}
          >
            <span className={styles.separatorLine} />
          </div>

          {!gift ? (
            <p className={styles.subheading}>{t.gift.unavailable}</p>
          ) : (
            <div ref={registerSlot("details")}>
              {gift.note && <p className={styles.giftNote}>{gift.note}</p>}

              {hasCompleteAccount && (
                <div
                  className={styles.giftAccountBox}
                  data-card-preset={resolveGiftCardPreset(gift.card_preset)}
                >
                  <p className={styles.giftBank}>{gift.bank_name}</p>
                  <p className={styles.giftNumber}>{gift.account_number}</p>
                  <p className={styles.giftHolder}>{gift.account_holder}</p>
                  <div className={styles.giftCopyWrap}>
                    <CopyAccountButton
                      accountNumber={gift.account_number}
                      language={language}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

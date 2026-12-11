"use client";

import Image from "next/image";
import { CopyAccountButton } from "@/features/public-invitations/components/copy-account-button";
import { parseVisibleGiftInformation } from "@/features/public-invitations/utils/invitation-formatters";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import type { SceneComponentProps } from "../../../engines/scene/scene-types";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";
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
  const separator = getAsset("thin-ornamental-separator");
  const envelope = getAsset("open-cream-envelope");
  const blushSeal = getAsset("blush-botanical-wax-seal");
  const meadow = getAsset("meadow-posy");

  const gift = parseVisibleGiftInformation(invitation.settings);
  const hasCompleteAccount = Boolean(
    gift?.bank_name && gift?.account_holder && gift?.account_number,
  );

  return (
    <div className={styles.scene}>
      <SceneBackdrop mistPosition="bottom" tone="soft" withMist />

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
        <div className={styles.card}>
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
            A Thoughtful Gift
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

          {!gift ? (
            <p className={styles.subheading}>
              Gift information is not available for this invitation.
            </p>
          ) : (
            <div ref={registerSlot("details")}>
              {gift.note && <p className={styles.giftNote}>{gift.note}</p>}

              {hasCompleteAccount && (
                <div
                  className={styles.giftAccountBox}
                  data-card-preset={gift.card_preset}
                >
                  <p className={styles.giftBank}>{gift.bank_name}</p>
                  <p className={styles.giftNumber}>{gift.account_number}</p>
                  <p className={styles.giftHolder}>{gift.account_holder}</p>
                  <div className={styles.giftCopyWrap}>
                    <CopyAccountButton accountNumber={gift.account_number} />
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

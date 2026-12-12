"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "@/features/public-invitations/i18n/invitation-translations";
import {
  formatParentNamesLine,
  getSafeExternalUrl,
} from "@/features/public-invitations/utils/invitation-formatters";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import type { SceneComponentProps } from "../../../engines/scene/scene-types";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";
import { WatercolorCardCorners } from "./card-corners";
import { SceneBackdrop } from "./scene-backdrop";

function getAsset(key: string) {
  return resolveThemeAsset(watercolorVoyageAssetManifest, key);
}

export function CoupleScene({
  invitation,
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const butterfly = getAsset("butterfly-pearl");

  const language = resolveInvitationLanguage(invitation.settings?.language);
  const t = getInvitationTranslations(language);

  const couple = invitation.couple;
  const groomName = couple?.groom_name?.trim() || t.couple.groomRole;
  const brideName = couple?.bride_name?.trim() || t.couple.brideRole;
  const groomInitial = groomName.charAt(0).toUpperCase() || "G";
  const brideInitial = brideName.charAt(0).toUpperCase() || "B";

  const groomParents = formatParentNamesLine(
    "groom",
    couple?.groom_father_name,
    couple?.groom_mother_name,
    language,
  );
  const brideParents = formatParentNamesLine(
    "bride",
    couple?.bride_father_name,
    couple?.bride_mother_name,
    language,
  );

  const groomSocial = getSafeExternalUrl(couple?.groom_social_url);
  const brideSocial = getSafeExternalUrl(couple?.bride_social_url);

  // Dedicated couple profile photos, completely separate from gallery media.
  const groomPhoto = couple?.groom_photo_url ?? null;
  const bridePhoto = couple?.bride_photo_url ?? null;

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

      <div className={styles.content}>
        <div className={`${styles.card} ${styles.cardDecorated}`}>
          <WatercolorCardCorners />
          <p className={styles.eyebrow} ref={registerSlot("eyebrow")}>
            Two Souls, One Voyage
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
            {t.couple.heading}
          </h2>

          <div
            aria-hidden="true"
            className={styles.separatorWrap}
            ref={registerSlot("divider")}
          >
            <span className={styles.separatorLine} />
          </div>

          <div className={styles.coupleGrid} ref={registerSlot("cards")}>
            <article className={styles.partnerCard}>
              <div className={styles.partnerAvatarFrame}>
                {groomPhoto ? (
                  <Image
                    alt={groomName}
                    className={styles.partnerPhoto}
                    fill
                    sizes="80px"
                    src={groomPhoto}
                    unoptimized
                  />
                ) : (
                  <span aria-hidden="true" className={styles.partnerMonogram}>
                    {groomInitial}
                  </span>
                )}
              </div>
              <div>
                <p className={styles.partnerRole}>{t.couple.groomRole}</p>
                <h3 className={styles.partnerName}>{groomName}</h3>
                {groomParents && (
                  <p className={styles.parentLine}>{groomParents}</p>
                )}
                {couple?.groom_description && (
                  <p className={styles.partnerBio}>{couple.groom_description}</p>
                )}
                {groomSocial && (
                  <a
                    className={styles.socialLink}
                    href={groomSocial}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <span>{t.couple.profileLink}</span>
                    <ArrowUpRight aria-hidden="true" size={13} />
                  </a>
                )}
              </div>
            </article>

            <article className={styles.partnerCard}>
              <div className={styles.partnerAvatarFrame}>
                {bridePhoto ? (
                  <Image
                    alt={brideName}
                    className={styles.partnerPhoto}
                    fill
                    sizes="80px"
                    src={bridePhoto}
                    unoptimized
                  />
                ) : (
                  <span aria-hidden="true" className={styles.partnerMonogram}>
                    {brideInitial}
                  </span>
                )}
              </div>
              <div>
                <p className={styles.partnerRole}>{t.couple.brideRole}</p>
                <h3 className={styles.partnerName}>{brideName}</h3>
                {brideParents && (
                  <p className={styles.parentLine}>{brideParents}</p>
                )}
                {couple?.bride_description && (
                  <p className={styles.partnerBio}>{couple.bride_description}</p>
                )}
                {brideSocial && (
                  <a
                    className={styles.socialLink}
                    href={brideSocial}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <span>{t.couple.profileLink}</span>
                    <ArrowUpRight aria-hidden="true" size={13} />
                  </a>
                )}
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}

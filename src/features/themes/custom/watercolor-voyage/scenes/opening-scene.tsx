"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  formatWeddingDateTime,
  getUpcomingEvent,
} from "@/features/public-invitations/utils/invitation-formatters";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import type { SceneComponentProps } from "../../../engines/scene/scene-types";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";
import { SceneBackdrop } from "./scene-backdrop";

function getAsset(key: string) {
  return resolveThemeAsset(watercolorVoyageAssetManifest, key);
}

export function OpeningScene({
  invitation,
  guest,
  isActive,
  headingId,
  headingRef,
  registerSlot,
  onNext,
}: SceneComponentProps) {
  const [openingPhase, setOpeningPhase] = useState<"closed" | "releasing" | "opened">("closed");
  const timersRef = useRef<number[]>([]);

  const closedEnvelope = getAsset("closed-ivory-envelope");
  const openEnvelope = getAsset("open-cream-envelope");
  const seal = getAsset("champagne-wax-seal");
  const ribbon = getAsset("silk-envelope-ribbon");
  const swallow = getAsset("swallow-turning");

  const groomName = invitation.couple?.groom_name?.trim() || null;
  const brideName = invitation.couple?.bride_name?.trim() || null;

  const primaryEvent =
    getUpcomingEvent(invitation) ?? invitation.events[0] ?? null;
  const primaryDate = primaryEvent
    ? formatWeddingDateTime(primaryEvent.start_at)?.date ?? null
    : null;

  // Reset envelope cleanly if the visitor navigates back to Opening
  useEffect(() => {
    if (!isActive) {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      const resetTimer = window.setTimeout(() => setOpeningPhase("closed"), 0);
      return () => window.clearTimeout(resetTimer);
    }
  }, [isActive]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  function handleOpenInvitation() {
    if (openingPhase !== "closed") {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      onNext();
      return;
    }

    // Step 1: Release wax seal & part silk ribbon
    setOpeningPhase("releasing");

    // Step 2: Transition closed envelope into open-envelope artwork & reveal card
    const openTimer = window.setTimeout(() => {
      setOpeningPhase("opened");
    }, 260);

    // Step 3: Trigger SceneHost cloud-curtain transition into Quran Verse
    const nextTimer = window.setTimeout(() => {
      onNext();
    }, 680);

    timersRef.current = [openTimer, nextTimer];
  }

  return (
    <div className={styles.scene}>
      <SceneBackdrop tone="opening" />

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
        <h2
          className={styles.eyebrow}
          id={headingId}
          ref={(el) => {
            headingRef(el);
            registerSlot("eyebrow")(el);
          }}
          tabIndex={-1}
        >
          {invitation.title}
        </h2>

        {groomName && brideName ? (
          <div className={styles.coupleStack} ref={registerSlot("title")}>
            <span className={styles.coupleStackName}>{groomName}</span>
            <span aria-hidden="true" className={styles.coupleStackAmpersand}>
              &amp;
            </span>
            <span className={styles.coupleStackName}>{brideName}</span>
          </div>
        ) : (
          <p className={styles.heading} ref={registerSlot("title")}>
            {invitation.title}
          </p>
        )}

        {primaryDate && <p className={styles.dateLine}>{primaryDate}</p>}

        {closedEnvelope && (
          <button
            aria-label="Open wedding invitation envelope"
            className={styles.envelopeButton}
            data-phase={openingPhase}
            disabled={openingPhase !== "closed"}
            onClick={handleOpenInvitation}
            ref={registerSlot("envelope")}
            type="button"
          >
            <span aria-hidden="true" className={styles.envelopeStage}>
              <Image
                alt=""
                className={styles.envelopeClosedLayer}
                height={closedEnvelope.entry.height}
                src={closedEnvelope.url}
                unoptimized
                width={closedEnvelope.entry.width}
              />

              {openEnvelope && (
                <Image
                  alt=""
                  className={styles.envelopeOpenLayer}
                  height={openEnvelope.entry.height}
                  src={openEnvelope.url}
                  unoptimized
                  width={openEnvelope.entry.width}
                />
              )}

              <span className={styles.envelopeCardPeek} />

              {ribbon && (
                <Image
                  alt=""
                  className={styles.envelopeRibbonLayer}
                  height={ribbon.entry.height}
                  src={ribbon.url}
                  unoptimized
                  width={ribbon.entry.width}
                />
              )}

              {seal && (
                <Image
                  alt=""
                  className={styles.waxSealLayer}
                  height={seal.entry.height}
                  src={seal.url}
                  unoptimized
                  width={seal.entry.width}
                />
              )}
            </span>
          </button>
        )}

        {guest?.name && (
          <div ref={registerSlot("guest")}>
            <p className={styles.guestGreeting}>Dear</p>
            <p className={styles.guestName}>{guest.name}</p>
          </div>
        )}

        <button
          className={styles.ctaButton}
          disabled={openingPhase !== "closed"}
          onClick={handleOpenInvitation}
          ref={registerSlot("cta")}
          type="button"
        >
          <span>
            {openingPhase === "closed" ? "Open Invitation" : "Opening..."}
          </span>
          <ArrowRight aria-hidden="true" size={16} />
        </button>
      </div>
    </div>
  );
}

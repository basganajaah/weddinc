"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, Compass, MapPin } from "lucide-react";
import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "@/features/public-invitations/i18n/invitation-translations";
import {
  formatWeddingDateTime,
  getEventTypeLabel,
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

/**
 * Scene B — Wedding Venue & Location (positioned immediately before Closing).
 * Displays venue name, complete address, and safe Google Maps navigation link
 * with event context tabs when multiple venues exist.
 */
export function VenueScene({
  invitation,
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const swallow = getAsset("swallow-turning");

  const venueEvents = invitation.events.filter((event) =>
    Boolean(
      event.venue_name?.trim() ||
        event.address?.trim() ||
        getSafeExternalUrl(event.maps_url),
    ),
  );
  const activeEvent =
    venueEvents.length > 0
      ? venueEvents[Math.min(selectedIndex, venueEvents.length - 1)]
      : null;

  const language = resolveInvitationLanguage(invitation.settings?.language);
  const t = getInvitationTranslations(language);

  const startFormatted = activeEvent
    ? formatWeddingDateTime(activeEvent.start_at, language)
    : null;
  const safeMapsUrl = activeEvent
    ? getSafeExternalUrl(activeEvent.maps_url)
    : null;

  return (
    <div className={styles.scene}>
      <SceneBackdrop tone="serene" />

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
            Location &amp; Directions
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
            {t.venue.heading}
          </h2>

          <div
            aria-hidden="true"
            className={styles.separatorWrap}
            ref={registerSlot("divider")}
          >
            <span className={styles.separatorLine} />
          </div>

          {venueEvents.length > 1 && (
            <div
              aria-label="Select event venue"
              className={styles.eventTabs}
              role="tablist"
            >
              {venueEvents.map((event, index) => {
                const isSelected =
                  index === Math.min(selectedIndex, venueEvents.length - 1);
                return (
                  <button
                    aria-selected={isSelected}
                    className={`${styles.eventTab} ${isSelected ? styles.eventTabActive : ""}`}
                    key={event.id}
                    onClick={() => setSelectedIndex(index)}
                    role="tab"
                    type="button"
                  >
                    {event.title}
                  </button>
                );
              })}
            </div>
          )}

          {!activeEvent ? (
            <p className={styles.subheading}>{t.venue.unavailable}</p>
          ) : (
            <article className={styles.venueCard} ref={registerSlot("venue")}>
              <div aria-hidden="true" className={styles.venuePinBadge}>
                <Compass size={18} />
              </div>

              <p className={styles.eventType}>
                {getEventTypeLabel(activeEvent.event_type, language)} &middot;{" "}
                {activeEvent.title}
              </p>

              {activeEvent.venue_name && (
                <h3 className={styles.venueName}>{activeEvent.venue_name}</h3>
              )}

              {activeEvent.address && (
                <p className={styles.venueAddress}>{activeEvent.address}</p>
              )}

              {startFormatted && (
                <p className={styles.venueContextMeta}>
                  {startFormatted.date} &middot; {startFormatted.time} WIB
                </p>
              )}

              {safeMapsUrl && (
                <a
                  className={styles.venueMapCta}
                  href={safeMapsUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <MapPin aria-hidden="true" size={15} />
                  <span>{t.venue.openInMaps}</span>
                  <ArrowUpRight aria-hidden="true" size={15} />
                </a>
              )}
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

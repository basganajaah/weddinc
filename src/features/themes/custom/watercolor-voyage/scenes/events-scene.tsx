"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PublicCountdown } from "@/features/public-invitations/components/public-countdown";
import {
  formatWeddingDateTime,
  getEventTypeLabel,
  getSafeExternalUrl,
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

export function EventsScene({
  invitation,
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const clock = getAsset("watercolor-clock-ornament");
  const separator = getAsset("thin-ornamental-separator");
  const countdownSep = getAsset("ornamental-countdown-separator");

  const upcomingEvent = getUpcomingEvent(invitation);
  const showCountdown =
    Boolean(invitation.settings?.show_countdown) && Boolean(upcomingEvent);
  const events = invitation.events;
  const activeEvent =
    events.length > 0
      ? events[Math.min(selectedIndex, events.length - 1)]
      : null;

  const startFormatted = activeEvent
    ? formatWeddingDateTime(activeEvent.start_at)
    : null;
  const endFormatted = activeEvent?.end_at
    ? formatWeddingDateTime(activeEvent.end_at)
    : null;
  const safeMapsUrl = activeEvent
    ? getSafeExternalUrl(activeEvent.maps_url)
    : null;

  return (
    <div className={styles.scene}>
      <SceneBackdrop tone="soft" />

      <div className={`${styles.content} ${styles.contentNarrow}`}>
        <div className={styles.card}>
          <p className={styles.eyebrow} ref={registerSlot("eyebrow")}>
            Save the Date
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
            Wedding Events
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

          {showCountdown && upcomingEvent && (
            <div
              className={styles.countdownPanel}
              ref={registerSlot("countdown")}
            >
              <div className={styles.countdownHeader}>
                {countdownSep && (
                  <Image
                    alt=""
                    aria-hidden="true"
                    className={styles.countdownSideOrnament}
                    height={countdownSep.entry.height}
                    src={countdownSep.url}
                    unoptimized
                    width={countdownSep.entry.width}
                  />
                )}
                {clock && (
                  <Image
                    alt=""
                    aria-hidden="true"
                    className={styles.clockOrnament}
                    height={clock.entry.height}
                    src={clock.url}
                    unoptimized
                    width={clock.entry.width}
                  />
                )}
                <p className={styles.countdownLabel}>Until We Celebrate</p>
                {countdownSep && (
                  <Image
                    alt=""
                    aria-hidden="true"
                    className={styles.countdownSideOrnament}
                    height={countdownSep.entry.height}
                    src={countdownSep.url}
                    unoptimized
                    width={countdownSep.entry.width}
                  />
                )}
              </div>
              <PublicCountdown targetDate={upcomingEvent.start_at} />
            </div>
          )}

          {events.length > 1 && (
            <div
              aria-label="Select wedding event"
              className={styles.eventTabs}
              role="tablist"
            >
              {events.map((event, index) => {
                const isSelected = index === Math.min(selectedIndex, events.length - 1);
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
            <p className={styles.subheading}>
              Event details will be shared soon.
            </p>
          ) : (
            <article className={styles.eventCard} ref={registerSlot("events")}>
              <p className={styles.eventType}>
                {getEventTypeLabel(activeEvent.event_type)}
              </p>
              <h3 className={styles.eventTitle}>{activeEvent.title}</h3>

              {startFormatted && (
                <p className={styles.eventMeta}>
                  {startFormatted.date} &middot; {startFormatted.time}
                  {endFormatted ? ` – ${endFormatted.time}` : ""} WIB
                </p>
              )}

              {activeEvent.venue_name && (
                <p className={styles.eventVenue}>{activeEvent.venue_name}</p>
              )}

              {activeEvent.address && (
                <p className={styles.eventMeta}>{activeEvent.address}</p>
              )}

              {safeMapsUrl && (
                <a
                  className={styles.mapLink}
                  href={safeMapsUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <MapPin aria-hidden="true" size={14} />
                  <span>Open Map</span>
                  <ArrowUpRight aria-hidden="true" size={14} />
                </a>
              )}
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

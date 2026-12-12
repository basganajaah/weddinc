"use client";

import Image from "next/image";
import { useState } from "react";
import { Calendar, CalendarPlus, Clock, Download } from "lucide-react";
import { PublicCountdown } from "@/features/public-invitations/components/public-countdown";
import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "@/features/public-invitations/i18n/invitation-translations";
import {
  buildCalendarEventPayload,
  buildEventIcsFilename,
  buildGoogleCalendarUrl,
  downloadEventIcs,
} from "@/features/public-invitations/utils/event-calendar";
import {
  formatWeddingDateTime,
  getEventTypeLabel,
  getUpcomingEvent,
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
 * Scene A — Wedding Date & Countdown.
 * Focused strictly on event date, time, event type/title, and countdown timer.
 * Venue address and map directions live in the dedicated VenueScene (#10).
 */
export function EventsScene({
  invitation,
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const clock = getAsset("watercolor-clock-ornament");
  const countdownSep = getAsset("ornamental-countdown-separator");

  const datedEvents = invitation.events.filter((event) =>
    Boolean(formatWeddingDateTime(event.start_at)),
  );
  const activeEvent =
    datedEvents.length > 0
      ? datedEvents[Math.min(selectedIndex, datedEvents.length - 1)]
      : null;

  const upcomingFallback = getUpcomingEvent(invitation);
  const countdownTarget =
    (activeEvent
      ? getUpcomingEvent({ ...invitation, events: [activeEvent] })
      : null) ?? upcomingFallback;
  const showCountdown =
    Boolean(invitation.settings?.show_countdown) && Boolean(countdownTarget);

  const language = resolveInvitationLanguage(invitation.settings?.language);
  const t = getInvitationTranslations(language);

  const startFormatted = activeEvent
    ? formatWeddingDateTime(activeEvent.start_at, language)
    : null;
  const endFormatted = activeEvent?.end_at
    ? formatWeddingDateTime(activeEvent.end_at, language)
    : null;

  const calendarPayload = activeEvent
    ? buildCalendarEventPayload({
        invitation,
        event: activeEvent,
        language,
      })
    : null;
  const googleCalendarUrl = calendarPayload
    ? buildGoogleCalendarUrl(calendarPayload)
    : null;

  return (
    <div className={styles.scene}>
      <SceneBackdrop tone="soft" />

      <div className={`${styles.content} ${styles.contentNarrow}`}>
        <div className={`${styles.card} ${styles.cardDecorated}`}>
          <WatercolorCardCorners />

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
            {t.events.dateHeading}
          </h2>

          <div
            aria-hidden="true"
            className={styles.separatorWrap}
            ref={registerSlot("divider")}
          >
            <span className={styles.separatorLine} />
          </div>

          {datedEvents.length > 1 && (
            <div
              aria-label="Select wedding event"
              className={styles.eventTabs}
              role="tablist"
            >
              {datedEvents.map((event, index) => {
                const isSelected =
                  index === Math.min(selectedIndex, datedEvents.length - 1);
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
            <p className={styles.subheading}>{t.events.unavailable}</p>
          ) : (
            <article className={styles.eventCard} ref={registerSlot("events")}>
              <p className={styles.eventType}>
                {getEventTypeLabel(activeEvent.event_type, language)}
              </p>
              <h3 className={styles.eventTitle}>{activeEvent.title}</h3>

              {startFormatted && (
                <div className={styles.eventScheduleBlock}>
                  <p className={styles.eventDateRow}>
                    <Calendar aria-hidden="true" size={14} />
                    <span>{startFormatted.date}</span>
                  </p>
                  <p className={styles.eventTimeRow}>
                    <Clock aria-hidden="true" size={14} />
                    <span>
                      {startFormatted.time}
                      {endFormatted ? ` – ${endFormatted.time}` : ""} WIB
                    </span>
                  </p>
                </div>
              )}

              {calendarPayload && googleCalendarUrl && (
                <div
                  aria-label={t.events.calendarActionsLabel}
                  className={styles.calendarActions}
                  role="group"
                >
                  <a
                    aria-label={`${t.events.addToGoogleCalendar} — ${activeEvent.title}`}
                    className={styles.calendarActionButton}
                    href={googleCalendarUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <CalendarPlus aria-hidden="true" size={13} />
                    <span>{t.events.addToGoogleCalendar}</span>
                  </a>
                  <button
                    aria-label={`${t.events.downloadCalendarFile} — ${activeEvent.title}`}
                    className={styles.calendarActionButton}
                    onClick={() =>
                      downloadEventIcs(
                        calendarPayload,
                        buildEventIcsFilename(
                          invitation.slug,
                          activeEvent.title,
                        ),
                      )
                    }
                    type="button"
                  >
                    <Download aria-hidden="true" size={13} />
                    <span>{t.events.downloadCalendarFile}</span>
                  </button>
                </div>
              )}
            </article>
          )}

          {showCountdown && countdownTarget && (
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
                <p className={styles.countdownLabel}>
                  {t.events.countdownHeading}
                </p>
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
              <PublicCountdown
                language={language}
                targetDate={countdownTarget.start_at}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

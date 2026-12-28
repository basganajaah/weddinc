"use client";

import { useCallback, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PublicInvitationMedia } from "../schemas/public-invitation-schema";
import {
  BotanicalSprig,
  ClassicCrest,
  ClassicFiligreeDivider,
  MidnightStarField,
  MinimalGeometricFrame,
  TerracottaSunsetEmblem,
} from "./theme-ornaments";

type InvitationAmbientStageProps = {
  themeKey:
    | "modern-minimal"
    | "classic-elegance"
    | "botanical-romance"
    | "terracotta-sunset"
    | "midnight-romance"
    | "generic";
  media: PublicInvitationMedia[];
  invitationTitle: string;
  coupleNames: string;
  groomInitial: string;
  brideInitial: string;
  eventDateLabel: string | null;
};

export function InvitationAmbientStage({
  themeKey,
  media,
  invitationTitle,
  coupleNames,
  groomInitial,
  brideInitial,
  eventDateLabel,
}: InvitationAmbientStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadedIndices, setLoadedIndices] = useState<number[]>([0]);

  const markLoaded = useCallback((index: number) => {
    setLoadedIndices((prev) => (prev.includes(index) ? prev : [...prev, index]));
  }, []);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      if (media.length === 0) return;
      const normalized = (nextIndex + media.length) % media.length;
      const preloadNext = (normalized + 1) % media.length;
      markLoaded(normalized);
      markLoaded(preloadNext);
      setActiveIndex(normalized);
    },
    [markLoaded, media.length],
  );

  const hasPhotos = media.length > 0;
  const safeActiveIndex = hasPhotos ? activeIndex % media.length : 0;
  const showCompactCounter = media.length > 5;

  return (
    <aside
      aria-label="Invitation visual stage"
      className="invitation-ambient-panel"
      data-has-photos={hasPhotos ? "true" : "false"}
      data-photo-count={media.length}
      data-theme-ambient={themeKey}
    >
      {hasPhotos ? (
        <div className="invitation-ambient-media-layer">
          <div className="invitation-ambient-focal-stage">
            <div className="invitation-ambient-focal-frame">
              {media.map((photo, index) => {
                if (!loadedIndices.includes(index) && index !== 0) {
                  return null;
                }

                const isActive = index === safeActiveIndex;

                return (
                  <div
                    aria-hidden={!isActive}
                    className="invitation-ambient-focal-slide"
                    data-active={isActive ? "true" : "false"}
                    key={photo.url}
                  >
                    <picture className="invitation-ambient-picture">
                      <source
                        media="(min-width: 64rem)"
                        srcSet={photo.desktopUrl ?? photo.url}
                      />
                      <img
                        alt={
                          isActive
                            ? `${coupleNames} wedding photograph ${index + 1}`
                            : ""
                        }
                        className="invitation-ambient-image"
                        decoding="async"
                        loading={index === 0 ? "eager" : "lazy"}
                        src={photo.url}
                      />
                    </picture>
                  </div>
                );
              })}
            </div>
          </div>

          <div aria-hidden="true" className="invitation-ambient-scrim" />
        </div>
      ) : (
        <div className="invitation-ambient-typographic">
          {themeKey === "modern-minimal" && (
            <>
              <MinimalGeometricFrame className="invitation-ambient-svg-frame" />
              <span aria-hidden="true" className="invitation-ambient-monogram">
                {groomInitial} / {brideInitial}
              </span>
            </>
          )}
          {themeKey === "classic-elegance" && (
            <>
              <ClassicCrest
                brideInitial={brideInitial}
                className="invitation-ambient-ornament"
                groomInitial={groomInitial}
              />
              <ClassicFiligreeDivider className="invitation-ambient-ornament" />
            </>
          )}
          {themeKey === "botanical-romance" && (
            <BotanicalSprig className="invitation-ambient-ornament invitation-ambient-ornament--botanical" />
          )}
          {themeKey === "terracotta-sunset" && (
            <TerracottaSunsetEmblem className="invitation-ambient-ornament invitation-ambient-ornament--terracotta" />
          )}
          {themeKey === "midnight-romance" && (
            <MidnightStarField className="invitation-ambient-ornament invitation-ambient-ornament--midnight" />
          )}
        </div>
      )}

      {themeKey === "botanical-romance" && (
        <div aria-hidden="true" className="invitation-ambient-botanical-accent">
          <BotanicalSprig />
        </div>
      )}

      {themeKey === "terracotta-sunset" && (
        <div aria-hidden="true" className="invitation-ambient-terracotta-accent">
          <TerracottaSunsetEmblem />
        </div>
      )}

      {themeKey === "midnight-romance" && (
        <div aria-hidden="true" className="invitation-ambient-midnight-glow" />
      )}

      {themeKey === "classic-elegance" && (
        <div aria-hidden="true" className="invitation-ambient-classic-frame" />
      )}

      <div className="invitation-ambient-caption">
        <p className="invitation-ambient-eyebrow">{invitationTitle}</p>
        <p className="invitation-ambient-names">{coupleNames}</p>
        {eventDateLabel && (
          <p className="invitation-ambient-date">{eventDateLabel}</p>
        )}
      </div>

      {media.length > 1 && (
        <div
          aria-label="Photo navigation"
          className="invitation-ambient-controls"
          role="group"
        >
          <button
            aria-label="Previous photo"
            className="invitation-ambient-control-btn"
            onClick={() => goToSlide(safeActiveIndex - 1)}
            type="button"
          >
            <ChevronLeft aria-hidden="true" size={16} />
          </button>

          <button
            aria-label="Next photo"
            className="invitation-ambient-control-btn"
            onClick={() => goToSlide(safeActiveIndex + 1)}
            type="button"
          >
            <ChevronRight aria-hidden="true" size={16} />
          </button>

          <span
            aria-live="polite"
            className="invitation-ambient-counter invitation-ambient-counter--mobile"
          >
            {String(safeActiveIndex + 1).padStart(2, "0")} /{" "}
            {String(media.length).padStart(2, "0")}
          </span>

          {showCompactCounter ? (
            <span aria-live="polite" className="invitation-ambient-counter invitation-ambient-counter--desktop">
              {safeActiveIndex + 1} / {media.length}
            </span>
          ) : (
            <div className="invitation-ambient-dots invitation-ambient-dots--desktop">
              {media.map((photo, index) => (
                <button
                  aria-label={`Show photo ${index + 1} of ${media.length}`}
                  aria-pressed={index === safeActiveIndex}
                  className="invitation-ambient-dot"
                  data-active={index === safeActiveIndex ? "true" : "false"}
                  key={photo.url}
                  onClick={() => goToSlide(index)}
                  type="button"
                />
              ))}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}

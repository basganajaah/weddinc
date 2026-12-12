"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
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

const GALLERY_SWIPE_THRESHOLD_PX = 36;

/**
 * Fullscreen no-scroll swipe-first Gallery slideshow with accessible lightbox
 * (`role="dialog" aria-modal="true"`). Horizontal pointer swipes isolate from
 * SceneHost's vertical swipe handler.
 */
export function GalleryScene({
  invitation,
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean } | null>(
    null,
  );

  const floralFrame = getAsset("delicate-floral-frame");
  const language = resolveInvitationLanguage(invitation.settings?.language);
  const t = getInvitationTranslations(language);
  const media = invitation.media;
  const total = media.length;
  const safeIndex = total > 0 ? Math.min(activeSlide, total - 1) : 0;
  const currentPhoto = total > 0 ? media[safeIndex] : null;

  const showPrev = useCallback(() => {
    if (total <= 1) return;
    setActiveSlide((idx) => (idx - 1 + total) % total);
  }, [total]);

  const showNext = useCallback(() => {
    if (total <= 1) return;
    setActiveSlide((idx) => (idx + 1) % total);
  }, [total]);

  useEffect(() => {
    if (!lightboxOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setLightboxOpen(false);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, showNext, showPrev]);

  function handleSlidePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.stopPropagation();
    dragStartRef.current = { x: event.clientX, y: event.clientY, moved: false };
  }

  function handleSlidePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const start = dragStartRef.current;
    if (!start) return;
    if (Math.abs(event.clientX - start.x) > 10) {
      start.moved = true;
      event.stopPropagation();
    }
  }

  function handleSlidePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (!start) return;

    const deltaX = start.x - event.clientX;
    const deltaY = start.y - event.clientY;

    if (
      Math.abs(deltaX) >= GALLERY_SWIPE_THRESHOLD_PX &&
      Math.abs(deltaX) > Math.abs(deltaY)
    ) {
      event.stopPropagation();
      if (deltaX > 0) {
        showNext();
      } else {
        showPrev();
      }
      return;
    }

    if (!start.moved && Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10) {
      setLightboxOpen(true);
    }
  }

  function handleStageKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      event.stopPropagation();
      showPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      showNext();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setLightboxOpen(true);
    }
  }

  return (
    <div className={styles.scene}>
      <SceneBackdrop tone="serene" />

      <div className={`${styles.content} ${styles.contentNarrow}`}>
        <div className={`${styles.card} ${styles.cardDecorated}`}>
          <WatercolorCardCorners />
          <p className={styles.eyebrow} ref={registerSlot("eyebrow")}>
            Gallery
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
            {t.gallery.heading}
          </h2>

          <div
            aria-hidden="true"
            className={styles.separatorWrap}
            ref={registerSlot("divider")}
          >
            <span className={styles.separatorLine} />
          </div>

          {!currentPhoto ? (
            <p className={styles.subheading}>{t.gallery.unavailable}</p>
          ) : (
            <div className={styles.slideshow} ref={registerSlot("gallery")}>
              <p className={styles.slideHint}>{t.gallery.swipeHint}</p>

              <div
                aria-label={`Photo ${safeIndex + 1} of ${total}. Swipe left or right to change photo, or press Enter to enlarge.`}
                aria-roledescription="slide"
                className={styles.slideshowFrame}
                onKeyDown={handleStageKeyDown}
                onPointerCancel={() => {
                  dragStartRef.current = null;
                }}
                onPointerDown={handleSlidePointerDown}
                onPointerMove={handleSlidePointerMove}
                onPointerUp={handleSlidePointerUp}
                role="button"
                tabIndex={0}
              >
                <Image
                  alt={`Wedding gallery photo ${safeIndex + 1}`}
                  className={styles.slideshowImage}
                  draggable={false}
                  fill
                  sizes="(max-width: 768px) 85vw, 480px"
                  src={currentPhoto.desktopUrl ?? currentPhoto.url}
                  unoptimized
                />
                {floralFrame && (
                  <Image
                    alt=""
                    aria-hidden="true"
                    className={styles.slideshowFloralFrame}
                    height={floralFrame.entry.height}
                    src={floralFrame.url}
                    unoptimized
                    width={floralFrame.entry.width}
                  />
                )}
              </div>

              {total > 1 && (
                <div
                  aria-label="Gallery slides"
                  className={styles.slideshowDots}
                  role="group"
                >
                  {media.map((photo, index) => {
                    const isCurrent = index === safeIndex;
                    return (
                      <button
                        aria-current={isCurrent ? "true" : undefined}
                        aria-label={`Show photo ${index + 1} of ${total}`}
                        className={`${styles.slideDot} ${isCurrent ? styles.slideDotActive : ""}`}
                        key={`${photo.url}-${index}`}
                        onClick={() => setActiveSlide(index)}
                        type="button"
                      />
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {lightboxOpen && currentPhoto && (
        <div
          aria-label="Photo gallery lightbox"
          aria-modal="true"
          className="invitation-lightbox"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setLightboxOpen(false);
            }
          }}
          role="dialog"
        >
          <div className="invitation-lightbox-toolbar">
            <span className="invitation-lightbox-counter">
              {safeIndex + 1} / {total}
            </span>
            <button
              aria-label="Close photo viewer"
              className="invitation-lightbox-icon-btn"
              onClick={() => setLightboxOpen(false)}
              type="button"
            >
              <X aria-hidden="true" size={20} />
            </button>
          </div>

          <div className="invitation-lightbox-stage">
            {total > 1 && (
              <button
                aria-label="Previous photo"
                className="invitation-lightbox-nav invitation-lightbox-nav--prev"
                onClick={showPrev}
                type="button"
              >
                <ChevronLeft aria-hidden="true" size={24} />
              </button>
            )}

            <div className="invitation-lightbox-frame">
              <Image
                alt={`Wedding gallery photo ${safeIndex + 1}`}
                className="invitation-lightbox-image"
                fill
                priority
                sizes="92vw"
                src={currentPhoto.desktopUrl ?? currentPhoto.url}
                unoptimized
              />
            </div>

            {total > 1 && (
              <button
                aria-label="Next photo"
                className="invitation-lightbox-nav invitation-lightbox-nav--next"
                onClick={showNext}
                type="button"
              >
                <ChevronRight aria-hidden="true" size={24} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

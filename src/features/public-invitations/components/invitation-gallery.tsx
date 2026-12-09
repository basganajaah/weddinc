"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { PublicInvitationMedia } from "../schemas/public-invitation-schema";

type InvitationGalleryProps = {
  media: PublicInvitationMedia[];
};

export function InvitationGallery({ media }: InvitationGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousIndexRef = useRef<number | null>(null);

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const showPrevious = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null) return null;
      return (current - 1 + media.length) % media.length;
    });
  }, [media.length]);

  const showNext = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null) return null;
      return (current + 1) % media.length;
    });
  }, [media.length]);

  useEffect(() => {
    if (activeIndex === null) {
      if (previousIndexRef.current !== null) {
        triggerRefs.current[previousIndexRef.current]?.focus();
        previousIndexRef.current = null;
      }
      return;
    }

    previousIndexRef.current = activeIndex;
    closeButtonRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === "ArrowLeft" && media.length > 1) {
        event.preventDefault();
        showPrevious();
      } else if (event.key === "ArrowRight" && media.length > 1) {
        event.preventDefault();
        showNext();
      } else if (event.key === "Tab") {
        const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
          "button:not([disabled])",
        );
        if (!focusables || focusables.length === 0) {
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current?.contains(document.activeElement)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, closeLightbox, media.length, showNext, showPrevious]);

  const activePhoto = activeIndex !== null ? media[activeIndex] : null;

  return (
    <>
      <ul className="invitation-gallery">
        {media.map((photo, index) => (
          <li className="invitation-gallery-item" key={photo.url}>
            <button
              ref={(element) => {
                triggerRefs.current[index] = element;
              }}
              aria-label={`Open wedding photo ${index + 1} of ${media.length}`}
              className="invitation-gallery-trigger"
              onClick={() => setActiveIndex(index)}
              type="button"
            >
              <Image
                alt={`Wedding gallery photo ${index + 1}`}
                className="object-cover"
                fill
                loading="lazy"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                src={photo.url}
                unoptimized
              />
            </button>
          </li>
        ))}
      </ul>

      {activePhoto && activeIndex !== null && (
        <div
          ref={dialogRef}
          aria-label="Photo gallery lightbox"
          aria-modal="true"
          className="invitation-lightbox"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeLightbox();
            }
          }}
          role="dialog"
        >
          <div className="invitation-lightbox-toolbar">
            <span className="invitation-lightbox-counter">
              {activeIndex + 1} / {media.length}
            </span>
            <button
              ref={closeButtonRef}
              aria-label="Close photo viewer"
              className="invitation-lightbox-icon-btn"
              onClick={closeLightbox}
              type="button"
            >
              <X aria-hidden="true" size={20} />
            </button>
          </div>

          <div className="invitation-lightbox-stage">
            {media.length > 1 && (
              <button
                aria-label="Previous photo"
                className="invitation-lightbox-nav invitation-lightbox-nav--prev"
                onClick={showPrevious}
                type="button"
              >
                <ChevronLeft aria-hidden="true" size={24} />
              </button>
            )}

            <div className="invitation-lightbox-frame">
              <Image
                alt={`Wedding gallery photo ${activeIndex + 1}`}
                className="invitation-lightbox-image"
                fill
                priority
                sizes="92vw"
                src={activePhoto.url}
                unoptimized
              />
            </div>

            {media.length > 1 && (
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
    </>
  );
}

"use client";

import {
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { InvitationLanguage } from "@/features/invitations/schemas/settings-schema";
import { getInvitationTranslations } from "@/features/public-invitations/i18n/invitation-translations";
import type { PublicInvitationWish } from "@/features/public-invitations/schemas/public-invitation-schema";

type PublicWishesCarouselProps = {
  wishes: PublicInvitationWish[];
  language?: InvitationLanguage;
};

const SWIPE_THRESHOLD_PX = 36;
const MAX_DOT_INDICATORS = 7;

function formatWishDate(value: string, locale: string, fallback: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function PublicWishesCarousel({
  wishes,
  language = "en",
}: PublicWishesCarouselProps) {
  const t = getInvitationTranslations(language);
  const [activeIndex, setActiveIndex] = useState(0);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  const total = wishes.length;
  const safeIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;
  const currentWish = total > 0 ? wishes[safeIndex] : null;

  function showPrev() {
    if (total <= 1) return;
    setActiveIndex((idx) => (idx - 1 + total) % total);
  }

  function showNext() {
    if (total <= 1) return;
    setActiveIndex((idx) => (idx + 1) % total);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.stopPropagation();
    pointerStartRef.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start || total <= 1) return;

    const deltaX = start.x - event.clientX;
    const deltaY = start.y - event.clientY;

    if (
      Math.abs(deltaX) >= SWIPE_THRESHOLD_PX &&
      Math.abs(deltaX) > Math.abs(deltaY)
    ) {
      event.stopPropagation();
      if (deltaX > 0) {
        showNext();
      } else {
        showPrev();
      }
    }
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (total <= 1) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      event.stopPropagation();
      showPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      showNext();
    }
  }

  if (!currentWish) {
    return <p className="invitation-wishes-empty">{t.wishes.empty}</p>;
  }

  return (
    <div
      aria-label="Approved wedding wishes"
      aria-roledescription="carousel"
      className="invitation-wishes-carousel"
      onKeyDown={handleKeyDown}
      onPointerCancel={() => {
        pointerStartRef.current = null;
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      tabIndex={total > 1 ? 0 : undefined}
    >
      <article
        aria-live="polite"
        aria-roledescription="slide"
        className="invitation-wishes-carousel-card"
      >
        <p className="invitation-wishes-carousel-message">
          {currentWish.message}
        </p>
        <footer className="invitation-wishes-carousel-footer">
          <span className="invitation-wishes-carousel-sender">
            {currentWish.sender_name}
          </span>
          <time
            className="invitation-wishes-carousel-date"
            dateTime={currentWish.created_at}
          >
            {formatWishDate(
              currentWish.created_at,
              t.locale,
              t.common.dateUnavailable,
            )}
          </time>
        </footer>
      </article>

      {total > 1 && (
        <div className="invitation-wishes-carousel-controls">
          <button
            aria-label="Previous wish"
            className="invitation-wishes-carousel-nav"
            onClick={showPrev}
            type="button"
          >
            <ChevronLeft aria-hidden="true" size={16} />
          </button>

          {total <= MAX_DOT_INDICATORS ? (
            <div
              aria-label="Wish slides"
              className="invitation-wishes-carousel-dots"
              role="group"
            >
              {wishes.map((wish, index) => {
                const isCurrent = index === safeIndex;
                return (
                  <button
                    aria-current={isCurrent ? "true" : undefined}
                    aria-label={`Show wish ${index + 1} of ${total}`}
                    className="invitation-wishes-carousel-dot"
                    data-active={isCurrent ? "true" : "false"}
                    key={`${wish.created_at}-${index}`}
                    onClick={() => setActiveIndex(index)}
                    type="button"
                  />
                );
              })}
            </div>
          ) : (
            <span
              aria-live="polite"
              className="invitation-wishes-carousel-counter"
            >
              {safeIndex + 1} / {total}
            </span>
          )}

          <button
            aria-label="Next wish"
            className="invitation-wishes-carousel-nav"
            onClick={showNext}
            type="button"
          >
            <ChevronRight aria-hidden="true" size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { InvitationLanguage } from "@/features/invitations/schemas/settings-schema";
import { getInvitationTranslations } from "@/features/public-invitations/i18n/invitation-translations";
import type { PublicInvitationWish } from "@/features/public-invitations/schemas/public-invitation-schema";

type PublicWishesPaginatedProps = {
  wishes: PublicInvitationWish[];
  pageSize?: number;
  language?: InvitationLanguage;
};

const DEFAULT_PAGE_SIZE = 3;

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

export function PublicWishesPaginated({
  wishes,
  pageSize = DEFAULT_PAGE_SIZE,
  language = "en",
}: PublicWishesPaginatedProps) {
  const t = getInvitationTranslations(language);
  const [pageIndex, setPageIndex] = useState(0);

  if (wishes.length === 0) {
    return <p className="invitation-wishes-empty">{t.wishes.empty}</p>;
  }

  const totalPages = Math.max(1, Math.ceil(wishes.length / pageSize));
  const safePage = Math.min(pageIndex, totalPages - 1);
  const start = safePage * pageSize;
  const visibleWishes = wishes.slice(start, start + pageSize);

  return (
    <div className="invitation-wishes-paginated">
      <ol
        aria-label="Approved wedding wishes"
        className="invitation-wishes-list"
      >
        {visibleWishes.map((wish, index) => (
          <li
            className="invitation-wish-card"
            key={`${wish.created_at}-${start + index}`}
          >
            <blockquote className="invitation-wish-message">
              {wish.message}
            </blockquote>
            <footer className="invitation-wish-attribution">
              <span>{wish.sender_name}</span>
              <time dateTime={wish.created_at}>
                {formatWishDate(
                  wish.created_at,
                  t.locale,
                  t.common.dateUnavailable,
                )}
              </time>
            </footer>
          </li>
        ))}
      </ol>

      {totalPages > 1 && (
        <nav
          aria-label="Wishes pagination"
          className="invitation-wishes-pagination"
        >
          <button
            aria-label="Previous wishes"
            className="invitation-wishes-page-btn"
            disabled={safePage === 0}
            onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
            type="button"
          >
            <ChevronLeft aria-hidden="true" size={16} />
            <span>{t.wishes.previous}</span>
          </button>

          <span aria-live="polite" className="invitation-wishes-page-status">
            {safePage + 1} / {totalPages}
          </span>

          <button
            aria-label="Next wishes"
            className="invitation-wishes-page-btn"
            disabled={safePage >= totalPages - 1}
            onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
            type="button"
          >
            <span>{t.wishes.next}</span>
            <ChevronRight aria-hidden="true" size={16} />
          </button>
        </nav>
      )}
    </div>
  );
}

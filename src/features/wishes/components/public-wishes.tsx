import type { PublicInvitationWish } from "@/features/public-invitations/schemas/public-invitation-schema";
import type { PublicWishFormAction } from "../types";
import { PublicWishForm } from "./public-wish-form";

type PublicWishesProps = {
  action: PublicWishFormAction;
  guestName: string | null;
  wishes: PublicInvitationWish[];
};

export function PublicWishes({
  action,
  guestName,
  wishes,
}: PublicWishesProps) {
  return (
    <div className="invitation-wishes">
      {wishes.length > 0 ? (
        <ol
          aria-label="Approved wedding wishes"
          className="invitation-wishes-list"
        >
          {wishes.map((wish, index) => (
            <li
              className="invitation-wish-card"
              key={`${wish.created_at}-${index}`}
            >
              <blockquote className="invitation-wish-message">
                {wish.message}
              </blockquote>
              <footer className="invitation-wish-attribution">
                <span>{wish.sender_name}</span>
                <time dateTime={wish.created_at}>
                  {formatWishDate(wish.created_at)}
                </time>
              </footer>
            </li>
          ))}
        </ol>
      ) : (
        <p className="invitation-wishes-empty">
          Be the first to share a wish for the couple.
        </p>
      )}

      <PublicWishForm action={action} guestName={guestName} />
    </div>
  );
}

function formatWishDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

import type { InvitationLanguage } from "@/features/invitations/schemas/settings-schema";
import type { PublicInvitationWish } from "@/features/public-invitations/schemas/public-invitation-schema";
import type { PublicWishFormAction } from "../types";
import { PublicWishForm } from "./public-wish-form";
import { PublicWishesCarousel } from "./public-wishes-carousel";
import { PublicWishesPaginated } from "./public-wishes-paginated";

type PublicWishesProps = {
  action: PublicWishFormAction;
  guestName: string | null;
  wishes: PublicInvitationWish[];
  displayMode?: "list" | "carousel";
  language?: InvitationLanguage;
};

export function PublicWishes({
  action,
  guestName,
  wishes,
  displayMode = "list",
  language = "en",
}: PublicWishesProps) {
  return (
    <div className="invitation-wishes" data-wishes-layout={displayMode}>
      {displayMode === "carousel" ? (
        <PublicWishesCarousel language={language} wishes={wishes} />
      ) : (
        <PublicWishesPaginated language={language} wishes={wishes} />
      )}

      <PublicWishForm
        action={action}
        guestName={guestName}
        language={language}
      />
    </div>
  );
}

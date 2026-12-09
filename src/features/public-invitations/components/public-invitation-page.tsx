import { notFound } from "next/navigation";
import { PublicRsvpForm } from "@/features/rsvps/components/public-rsvp-form";
import { submitPublicRsvpAction } from "@/features/rsvps/public-actions";
import { PublicWishes } from "@/features/wishes/components/public-wishes";
import { submitPublicWishAction } from "@/features/wishes/public-actions";
import { PublicInvitationRenderer } from "./public-invitation-renderer";
import { PublicInvitationExperience } from "./public-invitation-experience";
import { getPublicInvitation } from "../services/public-invitations";

type PublicInvitationPageProps = {
  slug: string;
  guestToken?: string;
};

export async function PublicInvitationPage({
  slug,
  guestToken,
}: PublicInvitationPageProps) {
  const result = await getPublicInvitation(slug, guestToken);

  if (result.status === "not-found") {
    notFound();
  }

  if (result.status === "error") {
    throw new Error("Unable to load this invitation.");
  }

  const { invitation, guest } = result;
  const rsvpContent = invitation.settings?.show_rsvp ? (
    guest ? (
      <PublicRsvpForm
        action={submitPublicRsvpAction.bind(null, slug, guestToken ?? null)}
        guestName={guest.name}
        initialResponse={guest.rsvp}
      />
    ) : (
      <p className="invitation-form-guidance">
        RSVP is available through your personalized invitation link.
      </p>
    )
  ) : undefined;
  const wishesContent = invitation.settings?.show_wishes ? (
    <PublicWishes
      action={submitPublicWishAction.bind(null, slug, guestToken ?? null)}
      guestName={guest?.name ?? null}
      wishes={invitation.wishes}
    />
  ) : undefined;

  const theme = invitation.theme ?? { slug: "generic", configuration: {} };

  return (
    <PublicInvitationExperience
      guest={guest}
      invitation={invitation}
      theme={theme}
    >
      <PublicInvitationRenderer
        guest={guest}
        invitation={invitation}
        rsvpContent={rsvpContent}
        wishesContent={wishesContent}
        withThemeWrapper={false}
      />
    </PublicInvitationExperience>
  );
}

import { notFound } from "next/navigation";
import { PublicRsvpForm } from "@/features/rsvps/components/public-rsvp-form";
import { submitPublicRsvpAction } from "@/features/rsvps/public-actions";
import { InvitationExperience } from "@/features/themes/engines/invitation-experience";
import { resolveEngine } from "@/features/themes/engines/resolve-engine";
import { PublicWishes } from "@/features/wishes/components/public-wishes";
import { submitPublicWishAction } from "@/features/wishes/public-actions";
import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "../i18n/invitation-translations";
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
  const language = resolveInvitationLanguage(invitation.settings?.language);
  const t = getInvitationTranslations(language);
  const resolvedEngine = resolveEngine(invitation.theme?.slug);
  const rsvpContent = invitation.settings?.show_rsvp ? (
    guest ? (
      <PublicRsvpForm
        action={submitPublicRsvpAction.bind(null, slug, guestToken ?? null)}
        guestName={guest.name}
        initialResponse={guest.rsvp}
        language={language}
      />
    ) : (
      <p className="invitation-form-guidance">{t.rsvp.personalizedOnly}</p>
    )
  ) : undefined;
  const wishesContent = invitation.settings?.show_wishes ? (
    <PublicWishes
      action={submitPublicWishAction.bind(null, slug, guestToken ?? null)}
      displayMode={resolvedEngine.engine === "scene" ? "carousel" : "list"}
      guestName={guest?.name ?? null}
      language={language}
      wishes={invitation.wishes}
    />
  ) : undefined;

  return (
    <InvitationExperience
      guest={guest}
      invitation={invitation}
      mode="public"
      rsvpContent={rsvpContent}
      wishesContent={wishesContent}
    />
  );
}

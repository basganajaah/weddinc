import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "@/features/public-invitations/i18n/invitation-translations";
import type { PublicInvitation } from "@/features/public-invitations/schemas/public-invitation-schema";

export function buildAdminPreviewSlots(invitation: PublicInvitation) {
  const language = resolveInvitationLanguage(invitation.settings?.language);
  const t = getInvitationTranslations(language);

  const rsvpContent = invitation.settings?.show_rsvp ? (
    <p className="invitation-form-guidance" data-preview-slot="rsvp">
      {t.rsvp.previewGuidance}
    </p>
  ) : undefined;

  const wishesContent = invitation.settings?.show_wishes ? (
    <p className="invitation-form-guidance" data-preview-slot="wishes">
      {t.wishes.previewGuidance}
    </p>
  ) : undefined;

  return { rsvpContent, wishesContent };
}

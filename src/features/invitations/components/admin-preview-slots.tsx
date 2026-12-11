import type { PublicInvitation } from "@/features/public-invitations/schemas/public-invitation-schema";

export function buildAdminPreviewSlots(invitation: PublicInvitation) {
  const rsvpContent = invitation.settings?.show_rsvp ? (
    <p className="invitation-form-guidance" data-preview-slot="rsvp">
      RSVP preview only. Guest RSVP submissions are disabled in Admin Preview.
    </p>
  ) : undefined;

  const wishesContent = invitation.settings?.show_wishes ? (
    <p className="invitation-form-guidance" data-preview-slot="wishes">
      Wishes preview only. Wish submissions are disabled in Admin Preview.
    </p>
  ) : undefined;

  return { rsvpContent, wishesContent };
}

import { invitationFormSchema } from "../schemas/invitation-schema";
import type { InvitationEditorRecord } from "../types";
import type { CoupleRecord } from "@/features/couples/types";

export type InvitationPublishReadiness = {
  invitationValid: boolean;
  coupleComplete: boolean;
  activeTheme: boolean;
  ready: boolean;
};

export function evaluateInvitationPublishReadiness(
  invitation: InvitationEditorRecord,
  couple: CoupleRecord | null,
  activeTheme: boolean,
): InvitationPublishReadiness {
  const invitationValid = invitationFormSchema.safeParse({
    title: invitation.title,
    slug: invitation.slug,
    theme_id: invitation.theme_id ?? "",
  }).success;
  const coupleComplete = Boolean(
    couple?.groom_name.trim() && couple.bride_name.trim(),
  );

  return {
    invitationValid,
    coupleComplete,
    activeTheme,
    ready: invitationValid && coupleComplete && activeTheme,
  };
}

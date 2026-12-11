import { PublicInvitationExperience } from "@/features/public-invitations/components/public-invitation-experience";
import { PublicInvitationRenderer } from "@/features/public-invitations/components/public-invitation-renderer";
import type { LandingEngineProps } from "../types";

export function LandingEngine({
  invitation,
  guest,
  rsvpContent,
  wishesContent,
  mode = "public",
}: LandingEngineProps) {
  const theme = invitation.theme ?? { slug: "generic", configuration: {} };

  return (
    <PublicInvitationExperience
      guest={guest}
      invitation={invitation}
      mode={mode}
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

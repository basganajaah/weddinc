import type { ReactNode } from "react";
import type {
  PublicGuestContext,
  PublicInvitation,
} from "@/features/public-invitations/schemas/public-invitation-schema";
import type {
  LandingThemeManifest,
  SceneThemeManifest,
} from "../types";

export type InvitationExperienceMode = "public" | "admin-preview" | "demo";

export type InvitationExperienceProps = {
  invitation: PublicInvitation;
  guest: PublicGuestContext | null;
  rsvpContent?: ReactNode;
  wishesContent?: ReactNode;
  mode?: InvitationExperienceMode;
};

export type LandingEngineProps = InvitationExperienceProps & {
  manifest: LandingThemeManifest | null;
};

export type SceneEnginePlaceholderProps = InvitationExperienceProps & {
  manifest: SceneThemeManifest;
};

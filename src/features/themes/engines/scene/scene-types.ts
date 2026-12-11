import type { ComponentType, ReactNode, RefCallback } from "react";
import type {
  PublicGuestContext,
  PublicInvitation,
} from "@/features/public-invitations/schemas/public-invitation-schema";
import type { SceneDefinition } from "../../types";
import type { InvitationExperienceMode } from "../types";

export type SceneComponentProps = {
  scene: SceneDefinition;
  invitation: PublicInvitation;
  guest: PublicGuestContext | null;
  rsvpContent?: ReactNode;
  wishesContent?: ReactNode;
  mode: InvitationExperienceMode;
  isActive: boolean;
  sceneIndex: number;
  totalScenes: number;
  headingId: string;
  headingRef: RefCallback<HTMLHeadingElement>;
  registerSlot: (slotName: string) => RefCallback<HTMLElement>;
  onNext: () => void;
  onPrev: () => void;
};

export type SceneComponentMap = Readonly<
  Record<string, ComponentType<SceneComponentProps>>
>;

import { hasCompleteMusicMetadata } from "@/features/invitations/schemas/settings-schema";
import type { PublicInvitation } from "@/features/public-invitations/schemas/public-invitation-schema";
import {
  formatWeddingDateTime,
  getSafeExternalUrl,
  getUpcomingEvent,
  parseVisibleGiftInformation,
} from "@/features/public-invitations/utils/invitation-formatters";
import type { SceneDefinition, SceneRequirement } from "../../types";

function hasEventDate(invitation: PublicInvitation): boolean {
  return invitation.events.some((event) =>
    Boolean(formatWeddingDateTime(event.start_at)),
  );
}

function hasVenueInformation(invitation: PublicInvitation): boolean {
  return invitation.events.some((event) =>
    Boolean(
      event.venue_name?.trim() ||
        event.address?.trim() ||
        getSafeExternalUrl(event.maps_url),
    ),
  );
}

function satisfiesRequirement(
  requirement: SceneRequirement,
  invitation: PublicInvitation,
  nowMs: number,
): boolean {
  const settings = invitation.settings;

  switch (requirement) {
    case "events":
      return hasEventDate(invitation);
    case "venue":
      return hasVenueInformation(invitation);
    case "countdown":
      return (
        Boolean(settings?.show_countdown) &&
        Boolean(getUpcomingEvent(invitation, nowMs))
      );
    case "music":
      return hasCompleteMusicMetadata(settings);
    case "gallery":
      return Boolean(settings?.show_gallery) && invitation.media.length > 0;
    case "gift":
      return Boolean(parseVisibleGiftInformation(settings));
    case "rsvp":
      return Boolean(settings?.show_rsvp);
    case "wishes":
      return Boolean(settings?.show_wishes);
  }
}

export function filterScenes(
  scenes: readonly SceneDefinition[],
  invitation: PublicInvitation,
  nowMs: number = Date.now(),
): SceneDefinition[] {
  const seen = new Set<string>();
  const filtered: SceneDefinition[] = [];

  for (const scene of scenes) {
    if (seen.has(scene.id)) {
      continue;
    }

    if (
      scene.requires &&
      !satisfiesRequirement(scene.requires, invitation, nowMs)
    ) {
      continue;
    }

    seen.add(scene.id);
    filtered.push(scene);
  }

  return filtered;
}

import "server-only";

import type { createClient } from "@/lib/supabase/server";
import { coupleRecordSchema } from "@/features/couples/schemas/couple-schema";
import type { CoupleRecord } from "@/features/couples/types";
import { listInvitationEvents } from "@/features/events/services/events";
import type { InvitationEvent } from "@/features/events/types";
import {
  defaultInvitationGiftInformation,
  invitationGiftInformationSchema,
  invitationSettingsRecordSchema,
} from "../schemas/settings-schema";
import type { InvitationSettings } from "../types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export const defaultInvitationSettings: InvitationSettings = {
  show_countdown: false,
  show_gallery: false,
  show_rsvp: false,
  show_wishes: false,
  show_gift: false,
  background_music_url: null,
  configuration: {},
  giftInformation: defaultInvitationGiftInformation,
};

export type InvitationContentResult =
  | {
      status: "success";
      couple: CoupleRecord | null;
      settings: InvitationSettings;
      events: InvitationEvent[];
    }
  | { status: "error" };

export async function getInvitationContentForEdit(
  supabase: SupabaseServerClient,
  invitationId: string,
): Promise<InvitationContentResult> {
  const [coupleResult, settingsResult, events] = await Promise.all([
    supabase
      .from("couples")
      .select(
        "groom_name, bride_name, groom_description, bride_description, groom_social_url, bride_social_url",
      )
      .eq("invitation_id", invitationId)
      .maybeSingle(),
    supabase
      .from("invitation_settings")
      .select(
        "show_countdown, show_gallery, show_rsvp, show_wishes, show_gift, background_music_url, configuration",
      )
      .eq("invitation_id", invitationId)
      .maybeSingle(),
    listInvitationEvents(supabase, invitationId),
  ]);

  if (coupleResult.error) {
    console.error("Invitation couple query failed", coupleResult.error.code);
    return { status: "error" };
  }

  if (settingsResult.error) {
    console.error(
      "Invitation settings query failed",
      settingsResult.error.code,
    );
    return { status: "error" };
  }

  if (events === null) {
    return { status: "error" };
  }

  const couple = coupleResult.data
    ? coupleRecordSchema.safeParse(coupleResult.data)
    : null;
  const parsedSettings = settingsResult.data
    ? invitationSettingsRecordSchema.safeParse(settingsResult.data)
    : null;

  if ((couple && !couple.success) || (parsedSettings && !parsedSettings.success)) {
    console.error("Invitation content validation failed");
    return { status: "error" };
  }

  const settingsData = parsedSettings?.data ?? defaultInvitationSettings;
  const giftInformation = invitationGiftInformationSchema.safeParse(
    settingsData.configuration.gift ?? defaultInvitationGiftInformation,
  );

  if (!giftInformation.success) {
    console.error("Invitation gift information validation failed");
    return { status: "error" };
  }

  return {
    status: "success",
    couple: couple?.data ?? null,
    settings: {
      ...settingsData,
      giftInformation: giftInformation.data,
    },
    events,
  };
}

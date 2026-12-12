import "server-only";

import type { createClient } from "@/lib/supabase/server";
import { coupleRecordSchema } from "@/features/couples/schemas/couple-schema";
import type { CoupleRecord } from "@/features/couples/types";
import { listInvitationEvents } from "@/features/events/services/events";
import type { InvitationEvent } from "@/features/events/types";
import { createInvitationMediaSignedUrls } from "@/features/media/services/media";
import {
  defaultInvitationGiftInformation,
  invitationGiftInformationSchema,
  invitationSettingsRecordSchema,
} from "../schemas/settings-schema";
import type { InvitationSettings } from "../types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export const defaultInvitationSettings: InvitationSettings = {
  language: "en",
  show_countdown: false,
  show_gallery: false,
  show_rsvp: false,
  show_wishes: false,
  show_gift: false,
  background_music_url: null,
  music_title: null,
  music_artist: null,
  music_lyric_excerpt: null,
  configuration: {},
  giftInformation: defaultInvitationGiftInformation,
};

export type InvitationContentResult =
  | {
      status: "success";
      couple: CoupleRecord | null;
      couplePhotoUrls: {
        groom: string | null;
        bride: string | null;
      };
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
        "groom_name, bride_name, groom_father_name, groom_mother_name, bride_father_name, bride_mother_name, groom_description, bride_description, groom_social_url, bride_social_url, groom_photo_path, bride_photo_path",
      )
      .eq("invitation_id", invitationId)
      .maybeSingle(),
    supabase
      .from("invitation_settings")
      .select(
        "language, show_countdown, show_gallery, show_rsvp, show_wishes, show_gift, background_music_url, music_title, music_artist, music_lyric_excerpt, configuration",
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

  if (
    (couple && !couple.success) ||
    (parsedSettings && !parsedSettings.success)
  ) {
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

  const coupleData = couple?.data ?? null;
  const photoEntries = [
    { role: "groom" as const, path: coupleData?.groom_photo_path ?? null },
    { role: "bride" as const, path: coupleData?.bride_photo_path ?? null },
  ].filter(
    (entry): entry is { role: "groom" | "bride"; path: string } =>
      Boolean(entry.path),
  );

  const signedPhotos =
    photoEntries.length > 0
      ? await createInvitationMediaSignedUrls(
          supabase,
          photoEntries.map((entry) => entry.path),
        )
      : { success: true as const, urls: [] as string[] };

  const couplePhotoUrls: { groom: string | null; bride: string | null } = {
    groom: null,
    bride: null,
  };
  if (signedPhotos.success) {
    photoEntries.forEach((entry, index) => {
      couplePhotoUrls[entry.role] = signedPhotos.urls[index] ?? null;
    });
  }

  return {
    status: "success",
    couple: coupleData,
    couplePhotoUrls,
    settings: {
      ...settingsData,
      giftInformation: giftInformation.data,
    },
    events,
  };
}

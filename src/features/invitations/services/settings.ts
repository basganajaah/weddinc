import "server-only";

import type { createClient } from "@/lib/supabase/server";
import {
  invitationGiftInformationSchema,
  invitationMusicMetadataSchema,
  invitationSettingsConfigurationSchema,
} from "../schemas/settings-schema";
import type { InvitationSettingsMutationValues } from "../types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export async function saveInvitationSettings(
  supabase: SupabaseServerClient,
  invitationId: string,
  values: InvitationSettingsMutationValues,
): Promise<{ success: true } | { success: false; code: string }> {
  const { data: existingSettings, error: lookupError } = await supabase
    .from("invitation_settings")
    .select("id, configuration")
    .eq("invitation_id", invitationId)
    .maybeSingle();

  if (lookupError) {
    console.error("Invitation settings lookup failed", lookupError.code);
    return { success: false, code: lookupError.code };
  }

  const configurationResult = invitationSettingsConfigurationSchema.safeParse(
    existingSettings?.configuration ?? {},
  );

  if (!configurationResult.success) {
    console.error("Invitation settings configuration validation failed");
    return { success: false, code: "INVALID_CONFIGURATION" };
  }

  const giftInformation = invitationGiftInformationSchema.safeParse(
    values.giftInformation,
  );

  if (!giftInformation.success) {
    console.error("Invitation gift information validation failed");
    return { success: false, code: "INVALID_GIFT_INFORMATION" };
  }

  const musicMetadata = invitationMusicMetadataSchema.safeParse({
    background_music_url: values.background_music_url,
    music_title: values.music_title,
    music_artist: values.music_artist,
    music_lyric_excerpt: values.music_lyric_excerpt,
  });

  if (!musicMetadata.success) {
    console.error("Invitation music metadata validation failed");
    return { success: false, code: "INVALID_MUSIC_METADATA" };
  }

  const configuration = { ...configurationResult.data };
  const hasGiftInformation = Boolean(
    giftInformation.data.bank_name ||
      giftInformation.data.account_holder ||
      giftInformation.data.account_number ||
      giftInformation.data.note,
  );

  if (hasGiftInformation) {
    configuration.gift = giftInformation.data;
  } else {
    delete configuration.gift;
  }

  const settingsValues = {
    language: values.language,
    show_countdown: values.show_countdown,
    show_gallery: values.show_gallery,
    show_rsvp: values.show_rsvp,
    show_wishes: values.show_wishes,
    show_gift: values.show_gift,
    background_music_url: musicMetadata.data.background_music_url,
    music_title: musicMetadata.data.music_title,
    music_artist: musicMetadata.data.music_artist,
    music_lyric_excerpt: musicMetadata.data.music_lyric_excerpt,
  };
  const result = existingSettings
    ? await supabase
        .from("invitation_settings")
        .update({ ...settingsValues, configuration })
        .eq("invitation_id", invitationId)
    : await supabase.from("invitation_settings").insert({
      invitation_id: invitationId,
      ...settingsValues,
      configuration,
    });

  if (result.error) {
    console.error("Invitation settings save failed", result.error.code);
    return { success: false, code: result.error.code };
  }

  return { success: true };
}

import "server-only";

import type { createClient } from "@/lib/supabase/server";
import {
  invitationGiftInformationSchema,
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

  const configuration = { ...configurationResult.data };
  const hasGiftInformation = Object.values(giftInformation.data).some(Boolean);

  if (hasGiftInformation) {
    configuration.gift = giftInformation.data;
  } else {
    delete configuration.gift;
  }

  const settingsValues = {
    show_countdown: values.show_countdown,
    show_gallery: values.show_gallery,
    show_rsvp: values.show_rsvp,
    show_wishes: values.show_wishes,
    show_gift: values.show_gift,
    background_music_url: values.background_music_url,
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

"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/authorization";
import { invitationIdSchema } from "./schemas/invitation-schema";
import { invitationSettingsFormSchema } from "./schemas/settings-schema";
import { getInvitationForEdit } from "./services/invitations";
import { revalidateInvitationPages } from "./services/revalidation";
import { saveInvitationSettings } from "./services/settings";
import type { InvitationSettingsActionState } from "./types";

function getCheckboxValue(formData: FormData, name: string) {
  const values = formData.getAll(name);

  if (values.length === 0) {
    return false;
  }

  return values.length === 1 && values[0] === "on" ? true : null;
}

export async function saveInvitationSettingsAction(
  invitationId: string,
  previousState: InvitationSettingsActionState,
  formData: FormData,
): Promise<InvitationSettingsActionState> {
  void previousState;
  const { supabase } = await requireAdmin();
  const parsedId = invitationIdSchema.safeParse(invitationId);

  if (!parsedId.success) {
    return { status: "error", message: "This invitation could not be found." };
  }

  const invitationResult = await getInvitationForEdit(
    supabase,
    parsedId.data,
  );

  if (invitationResult.status !== "found") {
    return {
      status: "error",
      message:
        invitationResult.status === "not-found"
          ? "This invitation could not be found."
          : "Unable to verify this invitation. Please try again.",
    };
  }

  const checkboxNames = [
    "show_countdown",
    "show_gallery",
    "show_rsvp",
    "show_wishes",
    "show_gift",
  ] as const;
  const checkboxValues = Object.fromEntries(
    checkboxNames.map((name) => [name, getCheckboxValue(formData, name)]),
  );

  if (Object.values(checkboxValues).some((value) => value === null)) {
    return {
      status: "error",
      message: "Invalid settings were submitted. Please review the form.",
    };
  }

  const parsed = invitationSettingsFormSchema.safeParse({
    language: formData.get("language") ?? "en",
    ...checkboxValues,
    background_music_url: formData.get("background_music_url") ?? "",
    music_title: formData.get("music_title") ?? "",
    music_artist: formData.get("music_artist") ?? "",
    music_lyric_excerpt: formData.get("music_lyric_excerpt") ?? "",
    gift_bank_name: formData.get("gift_bank_name"),
    gift_account_holder: formData.get("gift_account_holder"),
    gift_account_number: formData.get("gift_account_number"),
    gift_note: formData.get("gift_note"),
    gift_card_preset: formData.get("gift_card_preset") ?? "blue",
  });

  if (!parsed.success) {
    const fieldErrors: NonNullable<
      InvitationSettingsActionState["fieldErrors"]
    > = {};

    for (const issue of parsed.error.issues) {
      switch (issue.path[0]) {
        case "background_music_url":
          fieldErrors.background_music_url ??= issue.message;
          break;
        case "music_title":
          fieldErrors.music_title ??= issue.message;
          break;
        case "music_artist":
          fieldErrors.music_artist ??= issue.message;
          break;
        case "music_lyric_excerpt":
          fieldErrors.music_lyric_excerpt ??= issue.message;
          break;
        case "gift_bank_name":
          fieldErrors.gift_bank_name ??= issue.message;
          break;
        case "gift_account_holder":
          fieldErrors.gift_account_holder ??= issue.message;
          break;
        case "gift_account_number":
          fieldErrors.gift_account_number ??= issue.message;
          break;
        case "gift_note":
          fieldErrors.gift_note ??= issue.message;
          break;
      }
    }

    return {
      status: "error",
      message: "Please correct the highlighted field.",
      fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
    };
  }

  const result = await saveInvitationSettings(
    supabase,
    parsedId.data,
    parsed.data,
  );

  if (!result.success) {
    return {
      status: "error",
      message: "Unable to save invitation settings. Please try again.",
    };
  }

  revalidateInvitationPages(
    parsedId.data,
    invitationResult.invitation.slug,
  );
  redirect(`/admin/invitations/${parsedId.data}/edit?notice=settings-saved`);
}

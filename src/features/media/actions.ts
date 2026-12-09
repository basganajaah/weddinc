"use server";

import { requireAdmin } from "@/features/auth/authorization";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { revalidateInvitationPages } from "@/features/invitations/services/revalidation";
import {
  INVITATION_MEDIA_BUCKET,
  invitationMediaIdSchema,
} from "./schemas/media-schema";
import type { DeleteInvitationMediaState } from "./types";

export type { DeleteInvitationMediaState };

export async function deleteInvitationMediaAction(
  invitationId: string,
  mediaId: string,
  previousState: DeleteInvitationMediaState,
  formData: FormData,
): Promise<DeleteInvitationMediaState> {
  void previousState;
  void formData;
  const { supabase } = await requireAdmin();
  const parsedInvitationId = invitationIdSchema.safeParse(invitationId);
  const parsedMediaId = invitationMediaIdSchema.safeParse(mediaId);

  if (!parsedInvitationId.success || !parsedMediaId.success) {
    return {
      status: "error",
      message: "This photo could not be found.",
    };
  }

  const { data: invitation, error: invitationError } = await supabase
    .from("invitations")
    .select("slug")
    .eq("id", parsedInvitationId.data)
    .maybeSingle();

  if (invitationError) {
    console.error("Invitation media owner lookup failed", invitationError.code);
    return {
      status: "error",
      message: "Unable to remove this photo. Please try again.",
    };
  }

  if (!invitation) {
    return {
      status: "error",
      message: "This invitation could not be found.",
    };
  }

  const { data: media, error: mediaError } = await supabase
    .from("media")
    .select("file_path, desktop_file_path")
    .eq("id", parsedMediaId.data)
    .eq("invitation_id", parsedInvitationId.data)
    .maybeSingle();

  if (mediaError) {
    console.error("Invitation media lookup failed", mediaError.code);
    return {
      status: "error",
      message: "Unable to remove this photo. Please try again.",
    };
  }

  if (!media) {
    return {
      status: "error",
      message: "This photo no longer exists.",
    };
  }

  const pathsToRemove = media.desktop_file_path
    ? [media.file_path, media.desktop_file_path]
    : [media.file_path];

  const { error: storageError } = await supabase.storage
    .from(INVITATION_MEDIA_BUCKET)
    .remove(pathsToRemove);

  if (storageError) {
    console.error("Invitation media storage deletion failed", storageError.name);
    return {
      status: "error",
      message: "Unable to remove the stored photo files. Please retry.",
    };
  }

  const { data: deletedMedia, error: deleteError } = await supabase
    .from("media")
    .delete()
    .eq("id", parsedMediaId.data)
    .eq("invitation_id", parsedInvitationId.data)
    .select("id")
    .maybeSingle();

  if (deleteError) {
    console.error("Invitation media record deletion failed", deleteError.code);
    return {
      status: "error",
      message: "The photo file was removed, but its record could not be updated. Please retry.",
    };
  }

  if (!deletedMedia) {
    return {
      status: "error",
      message: "The photo changed while it was being removed. Refresh and try again.",
    };
  }

  revalidateInvitationPages(parsedInvitationId.data, invitation.slug);

  return { status: "success", message: "Photo removed." };
}

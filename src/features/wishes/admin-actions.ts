"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/authorization";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { updateInvitationWishModeration } from "./services/wishes";
import { wishModerationStatusSchema } from "./schemas/wish-schema";
import type {
  WishModerationActionState,
} from "./types";

const wishIdSchema = z.string().uuid();

export async function updateInvitationWishModerationAction(
  invitationId: string,
  wishId: string,
  previousState: WishModerationActionState,
  formData: FormData,
): Promise<WishModerationActionState> {
  void previousState;
  const { supabase } = await requireAdmin();
  const parsedInvitationId = invitationIdSchema.safeParse(invitationId);
  const parsedWishId = wishIdSchema.safeParse(wishId);
  const parsedStatus = wishModerationStatusSchema.safeParse(
    formData.get("status"),
  );

  if (!parsedInvitationId.success || !parsedWishId.success) {
    return { status: "error", message: "This wish could not be found." };
  }

  if (!parsedStatus.success) {
    return { status: "error", message: "This status is not supported." };
  }

  const invitation = await getInvitationForEdit(
    supabase,
    parsedInvitationId.data,
  );

  if (invitation.status !== "found") {
    return {
      status: "error",
      message:
        invitation.status === "error"
          ? "Unable to verify this invitation. Please try again."
          : "This invitation could not be found.",
    };
  }

  const result = await updateInvitationWishModeration(
    supabase,
    invitation.invitation.id,
    parsedWishId.data,
    parsedStatus.data,
  );

  if (!result.success) {
    return {
      status: "error",
      message:
        result.reason === "not-found"
          ? "This wish could not be found for the selected invitation."
          : "Unable to update this wish. Please try again.",
    };
  }

  revalidatePath(
    `/admin/invitations/${parsedInvitationId.data}/wishes`,
  );
  revalidatePath(`/invitation/${invitation.invitation.slug}`);

  return { status: "success", message: "Wish status updated." };
}

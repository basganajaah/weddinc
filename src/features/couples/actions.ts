"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/authorization";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { revalidateInvitationPages } from "@/features/invitations/services/revalidation";
import { saveInvitationCouple } from "./services/couples";
import { coupleFormSchema } from "./schemas/couple-schema";
import type { CoupleActionState, CoupleFormField } from "./types";

const initialErrorMessage = "Please correct the highlighted fields.";

function getValidationState(
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>,
): CoupleActionState {
  const fieldErrors: NonNullable<CoupleActionState["fieldErrors"]> = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (
      typeof field === "string" &&
      isCoupleFormField(field) &&
      !fieldErrors[field]
    ) {
      fieldErrors[field] = issue.message;
    }
  }

  return {
    status: "error",
    message: initialErrorMessage,
    fieldErrors,
  };
}

function isCoupleFormField(field: string): field is CoupleFormField {
  return (
    field === "groom_name" ||
    field === "bride_name" ||
    field === "groom_father_name" ||
    field === "groom_mother_name" ||
    field === "bride_father_name" ||
    field === "bride_mother_name" ||
    field === "groom_description" ||
    field === "bride_description" ||
    field === "groom_social_url" ||
    field === "bride_social_url" ||
    field === "groom_photo_path" ||
    field === "bride_photo_path"
  );
}

export async function saveInvitationCoupleAction(
  invitationId: string,
  previousState: CoupleActionState,
  formData: FormData,
): Promise<CoupleActionState> {
  void previousState;
  const { supabase } = await requireAdmin();
  const parsedId = invitationIdSchema.safeParse(invitationId);

  if (!parsedId.success) {
    return { status: "error", message: "This invitation could not be found." };
  }

  const invitationResult = await getInvitationForEdit(supabase, parsedId.data);

  if (invitationResult.status !== "found") {
    return {
      status: "error",
      message:
        invitationResult.status === "not-found"
          ? "This invitation could not be found."
          : "Unable to verify this invitation. Please try again.",
    };
  }

  const parsed = coupleFormSchema.safeParse({
    groom_name: formData.get("groom_name"),
    bride_name: formData.get("bride_name"),
    groom_father_name: formData.get("groom_father_name") ?? "",
    groom_mother_name: formData.get("groom_mother_name") ?? "",
    bride_father_name: formData.get("bride_father_name") ?? "",
    bride_mother_name: formData.get("bride_mother_name") ?? "",
    groom_description: formData.get("groom_description"),
    bride_description: formData.get("bride_description"),
    groom_social_url: formData.get("groom_social_url"),
    bride_social_url: formData.get("bride_social_url"),
    groom_photo_path: formData.get("groom_photo_path") ?? "",
    bride_photo_path: formData.get("bride_photo_path") ?? "",
  });

  if (!parsed.success) {
    return getValidationState(parsed.error.issues);
  }

  const result = await saveInvitationCouple(
    supabase,
    parsedId.data,
    parsed.data,
  );

  if (!result.success) {
    return {
      status: "error",
      message: "Unable to save couple details. Please try again.",
    };
  }

  revalidateInvitationPages(parsedId.data, invitationResult.invitation.slug);
  redirect(`/admin/invitations/${parsedId.data}/edit?notice=couple-saved`);
}

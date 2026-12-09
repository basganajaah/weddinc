"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { publicRsvpSchema } from "./schemas/public-rsvp-schema";
import type { PublicRsvpActionState } from "./types";

const slugSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const guestTokenSchema = z.string().min(32).max(256);

const validationMessage = "Please correct the highlighted fields.";
const unavailableMessage = "RSVP is not available for this invitation.";
const failureMessage = "Unable to save your RSVP. Please try again.";

function getValidationState(
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>,
): PublicRsvpActionState {
  const fieldErrors: NonNullable<PublicRsvpActionState["fieldErrors"]> = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (
      (field === "attendanceStatus" || field === "guestCount") &&
      !fieldErrors[field]
    ) {
      fieldErrors[field] = issue.message;
    }
  }

  return { status: "error", message: validationMessage, fieldErrors };
}

export async function submitPublicRsvpAction(
  slug: string,
  guestToken: string | null,
  previousState: PublicRsvpActionState,
  formData: FormData,
): Promise<PublicRsvpActionState> {
  void previousState;

  if (
    !slugSchema.safeParse(slug).success ||
    !guestTokenSchema.safeParse(guestToken).success
  ) {
    return { status: "error", message: unavailableMessage };
  }

  const parsed = publicRsvpSchema.safeParse({
    attendanceStatus: formData.get("attendanceStatus"),
    guestCount: formData.get("guestCount"),
  });

  if (!parsed.success) {
    return getValidationState(parsed.error.issues);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_public_rsvp", {
    p_slug: slug,
    p_guest_token: guestToken,
    p_attendance_status: parsed.data.attendanceStatus,
    p_guest_count: parsed.data.guestCount,
  });

  if (error) {
    console.error("Public RSVP submission failed", error.code);
    return { status: "error", message: failureMessage };
  }

  if (data === "success") {
    revalidatePath(`/invitation/${slug}/guest/${guestToken}`);
    return {
      status: "success",
      message: "Your RSVP has been saved. You can update it by submitting again.",
    };
  }

  if (data === "rate_limited") {
    return {
      status: "error",
      message: "Please wait a moment before submitting another RSVP.",
    };
  }

  if (data === "invalid_guest") {
    return {
      status: "error",
      message: "This personalized invitation link is no longer valid.",
    };
  }

  if (data === "unavailable") {
    return { status: "error", message: unavailableMessage };
  }

  return { status: "error", message: failureMessage };
}

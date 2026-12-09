"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { publicWishSchema } from "./schemas/wish-schema";
import type { PublicWishActionState } from "./types";

const slugSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const guestTokenSchema = z.string().min(32).max(256);

function getValidationState(
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>,
): PublicWishActionState {
  const fieldErrors: NonNullable<PublicWishActionState["fieldErrors"]> = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (
      (field === "senderName" || field === "message") &&
      !fieldErrors[field]
    ) {
      fieldErrors[field] = issue.message;
    }
  }

  return {
    status: "error",
    message: "Please correct the highlighted fields.",
    fieldErrors,
  };
}

export async function submitPublicWishAction(
  slug: string,
  guestToken: string | null,
  previousState: PublicWishActionState,
  formData: FormData,
): Promise<PublicWishActionState> {
  void previousState;

  if (
    !slugSchema.safeParse(slug).success ||
    (guestToken !== null && !guestTokenSchema.safeParse(guestToken).success)
  ) {
    return {
      status: "error",
      message: "This invitation link is no longer valid.",
    };
  }

  const parsed = publicWishSchema.safeParse({
    senderName: formData.get("senderName"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return getValidationState(parsed.error.issues);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_public_wish", {
    p_slug: slug,
    p_guest_token: guestToken,
    p_sender_name: parsed.data.senderName,
    p_message: parsed.data.message,
  });

  if (error) {
    console.error("Public wish submission failed", error.code);
    return {
      status: "error",
      message: "Unable to submit your wish. Please try again.",
    };
  }

  if (data === "success") {
    revalidatePath(
      guestToken
        ? `/invitation/${slug}/guest/${guestToken}`
        : `/invitation/${slug}`,
    );
    return {
      status: "success",
      message: "Thank you. Your wish has been submitted for review.",
    };
  }

  if (data === "rate_limited") {
    return {
      status: "error",
      message: "Please wait a moment before submitting another wish.",
    };
  }

  if (data === "invalid_guest") {
    return {
      status: "error",
      message: "This personalized invitation link is no longer valid.",
    };
  }

  if (data === "unavailable") {
    return {
      status: "error",
      message: "Wishes are not available for this invitation.",
    };
  }

  return {
    status: "error",
    message: "Unable to submit your wish. Please try again.",
  };
}

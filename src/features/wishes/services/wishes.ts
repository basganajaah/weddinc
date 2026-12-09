import "server-only";

import { z } from "zod";
import type { createClient } from "@/lib/supabase/server";
import {
  WISH_MODERATION_STATUSES,
  type InvitationWish,
  type WishModerationStatus,
} from "../types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

const invitationWishesSchema = z.array(
  z.object({
    id: z.string().uuid(),
    sender_name: z.string().trim().min(1),
    message: z.string().min(1),
    moderation_status: z.enum(WISH_MODERATION_STATUSES),
    created_at: z.string().min(1),
  }),
);

export type WishModerationMutationResult =
  | { success: true }
  | { success: false; reason: "database"; code: string }
  | { success: false; reason: "not-found" };

export async function listInvitationWishes(
  supabase: SupabaseServerClient,
  invitationId: string,
): Promise<InvitationWish[] | null> {
  const { data, error } = await supabase
    .from("wishes")
    .select("id, sender_name, message, moderation_status, created_at")
    .eq("invitation_id", invitationId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Invitation wishes query failed", error.code);
    return null;
  }

  const parsed = invitationWishesSchema.safeParse(data ?? []);

  if (!parsed.success) {
    console.error("Invitation wishes validation failed");
    return null;
  }

  return parsed.data;
}

export async function updateInvitationWishModeration(
  supabase: SupabaseServerClient,
  invitationId: string,
  wishId: string,
  status: WishModerationStatus,
): Promise<WishModerationMutationResult> {
  const { data, error } = await supabase
    .from("wishes")
    .update({ moderation_status: status })
    .eq("invitation_id", invitationId)
    .eq("id", wishId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Invitation wish moderation update failed", error.code);
    return { success: false, reason: "database", code: error.code };
  }

  return data
    ? { success: true }
    : { success: false, reason: "not-found" };
}

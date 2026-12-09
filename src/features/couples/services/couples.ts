import "server-only";

import type { createClient } from "@/lib/supabase/server";
import type { CoupleFormValues } from "../types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export type CoupleMutationResult =
  | { success: true }
  | { success: false; code: string };

export async function saveInvitationCouple(
  supabase: SupabaseServerClient,
  invitationId: string,
  values: CoupleFormValues,
): Promise<CoupleMutationResult> {
  const { error } = await supabase.from("couples").upsert(
    {
      invitation_id: invitationId,
      ...values,
    },
    { onConflict: "invitation_id" },
  );

  if (error) {
    console.error("Invitation couple save failed", error.code);
    return { success: false, code: error.code };
  }

  return { success: true };
}

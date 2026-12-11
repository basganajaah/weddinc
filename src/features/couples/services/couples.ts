import "server-only";

import type { createClient } from "@/lib/supabase/server";
import { coupleFormSchema } from "../schemas/couple-schema";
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
  const parsed = coupleFormSchema.safeParse({
    ...values,
    groom_father_name: values.groom_father_name ?? "",
    groom_mother_name: values.groom_mother_name ?? "",
    bride_father_name: values.bride_father_name ?? "",
    bride_mother_name: values.bride_mother_name ?? "",
    groom_description: values.groom_description ?? "",
    bride_description: values.bride_description ?? "",
    groom_social_url: values.groom_social_url ?? "",
    bride_social_url: values.bride_social_url ?? "",
    groom_photo_path: values.groom_photo_path ?? "",
    bride_photo_path: values.bride_photo_path ?? "",
  });

  if (!parsed.success) {
    console.error("Invitation couple service validation failed");
    return { success: false, code: "INVALID_COUPLE" };
  }

  const { error } = await supabase.from("couples").upsert(
    {
      invitation_id: invitationId,
      ...parsed.data,
    },
    { onConflict: "invitation_id" },
  );

  if (error) {
    console.error("Invitation couple save failed", error.code);
    return { success: false, code: error.code };
  }

  return { success: true };
}

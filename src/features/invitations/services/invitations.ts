import "server-only";

import type { createClient } from "@/lib/supabase/server";
import type {
  InvitationEditorRecord,
  InvitationSummary,
} from "../types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export type InvitationMutationResult =
  | { success: true }
  | { success: false; reason: "database"; code: string };

export type InvitationLookupResult =
  | { status: "found"; invitation: InvitationEditorRecord }
  | { status: "not-found" }
  | { status: "error" };

export async function listInvitations(
  supabase: SupabaseServerClient,
): Promise<InvitationSummary[] | null> {
  const { data, error } = await supabase
    .from("invitations")
    .select("id, title, slug, status, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Invitation list query failed", error.code);
    return null;
  }

  return data ?? [];
}

export async function getInvitationForEdit(
  supabase: SupabaseServerClient,
  id: string,
): Promise<InvitationLookupResult> {
  const { data, error } = await supabase
    .from("invitations")
    .select("id, title, slug, status, theme_id")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Invitation lookup failed", error.code);
    return { status: "error" };
  }

  if (!data) {
    return { status: "not-found" };
  }

  return { status: "found", invitation: data };
}

export async function createInvitation(
  supabase: SupabaseServerClient,
  values: { title: string; slug: string; theme_id: string | null },
): Promise<InvitationMutationResult> {
  const { error } = await supabase.from("invitations").insert({
    title: values.title,
    slug: values.slug,
    status: "draft",
    theme_id: values.theme_id,
  });

  if (error) {
    console.error("Invitation insert failed", error.code);
    return { success: false, reason: "database", code: error.code };
  }

  return { success: true };
}

export async function updateInvitation(
  supabase: SupabaseServerClient,
  id: string,
  values: { title: string; slug: string; theme_id: string | null },
): Promise<InvitationMutationResult | { success: false; reason: "not-found" }> {
  const { data, error } = await supabase
    .from("invitations")
    .update({
      title: values.title,
      slug: values.slug,
      theme_id: values.theme_id,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Invitation update failed", error.code);
    return { success: false, reason: "database", code: error.code };
  }

  if (!data) {
    return { success: false, reason: "not-found" };
  }

  return { success: true };
}

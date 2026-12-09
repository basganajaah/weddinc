import "server-only";

import type { createClient } from "@/lib/supabase/server";
import type {
  EventMutationValues,
  InvitationEvent,
} from "../types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export type EventLookupResult =
  | { status: "found"; event: InvitationEvent }
  | { status: "not-found" }
  | { status: "error" };

export type EventMutationResult =
  | { success: true }
  | { success: false; reason: "database"; code: string }
  | { success: false; reason: "not-found" };

export async function listInvitationEvents(
  supabase: SupabaseServerClient,
  invitationId: string,
): Promise<InvitationEvent[] | null> {
  const { data, error } = await supabase
    .from("events")
    .select(
      "id, invitation_id, title, event_type, start_at, end_at, venue_name, address, maps_url",
    )
    .eq("invitation_id", invitationId)
    .order("start_at", { ascending: true });

  if (error) {
    console.error("Invitation event list query failed", error.code);
    return null;
  }

  return data ?? [];
}

export async function getInvitationEvent(
  supabase: SupabaseServerClient,
  invitationId: string,
  eventId: string,
): Promise<EventLookupResult> {
  const { data, error } = await supabase
    .from("events")
    .select(
      "id, invitation_id, title, event_type, start_at, end_at, venue_name, address, maps_url",
    )
    .eq("invitation_id", invitationId)
    .eq("id", eventId)
    .maybeSingle();

  if (error) {
    console.error("Invitation event lookup failed", error.code);
    return { status: "error" };
  }

  if (!data) {
    return { status: "not-found" };
  }

  return { status: "found", event: data };
}

export async function createInvitationEvent(
  supabase: SupabaseServerClient,
  invitationId: string,
  values: EventMutationValues,
): Promise<EventMutationResult> {
  const { error } = await supabase.from("events").insert({
    invitation_id: invitationId,
    ...values,
  });

  if (error) {
    console.error("Invitation event insert failed", error.code);
    return { success: false, reason: "database", code: error.code };
  }

  return { success: true };
}

export async function updateInvitationEvent(
  supabase: SupabaseServerClient,
  invitationId: string,
  eventId: string,
  values: EventMutationValues,
): Promise<EventMutationResult> {
  const { data, error } = await supabase
    .from("events")
    .update(values)
    .eq("invitation_id", invitationId)
    .eq("id", eventId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Invitation event update failed", error.code);
    return { success: false, reason: "database", code: error.code };
  }

  if (!data) {
    return { success: false, reason: "not-found" };
  }

  return { success: true };
}

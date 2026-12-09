import "server-only";

import { randomBytes } from "node:crypto";
import { z } from "zod";
import type { createClient } from "@/lib/supabase/server";
import { RSVP_STATUSES } from "@/features/rsvps/types";
import type {
  GuestDistributionStatus,
  GuestMutationValues,
  InvitationGuest,
  InvitationGuestEditorRecord,
} from "../types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

const invitationGuestRowsSchema = z.array(
  z.object({
    id: z.string().uuid(),
    name: z.string().trim().min(1),
    category: z.string().nullable(),
    phone_number: z.string().nullable(),
    distribution_status: z.string(),
    distribution_status_updated_at: z.string().nullable(),
    rsvp: z
      .object({
        attendance_status: z.enum(RSVP_STATUSES),
        guest_count: z.number().int().nonnegative(),
      })
      .nullable(),
  }),
);

export type GuestLookupResult =
  | { status: "found"; guest: InvitationGuestEditorRecord }
  | { status: "not-found" }
  | { status: "error" };

export type GuestTokenLookupResult =
  | { status: "found"; token: string }
  | { status: "not-found" }
  | { status: "error" };

export type GuestWhatsAppLookupResult =
  | {
      status: "found";
      guest: {
        name: string;
        phoneNumber: string;
        token: string;
      };
      couple: { groomName: string; brideName: string } | null;
    }
  | { status: "missing-phone" }
  | { status: "not-found" }
  | { status: "error" };

export type GuestCsvLookupResult =
  | {
      status: "found";
      guests: Array<{
        name: string;
        phoneNumber: string | null;
        category: string | null;
        distributionStatus: GuestDistributionStatus;
        token: string;
      }>;
    }
  | { status: "error" };

export type GuestMutationResult =
  | { success: true }
  | { success: false; reason: "database"; code: string }
  | { success: false; reason: "not-found" };

function isGuestDistributionStatus(
  value: unknown,
): value is GuestDistributionStatus {
  return value === "pending" || value === "sent";
}

export async function listInvitationGuests(
  supabase: SupabaseServerClient,
  invitationId: string,
): Promise<InvitationGuest[] | null> {
  const { data, error } = await supabase
    .from("guests")
    .select(
      "id, name, category, phone_number, distribution_status, distribution_status_updated_at, rsvp:rsvps(attendance_status, guest_count)",
    )
    .eq("invitation_id", invitationId)
    .order("name", { ascending: true });

  if (error) {
    console.error("Invitation guest list query failed", error.code);
    return null;
  }

  const parsedRows = invitationGuestRowsSchema.safeParse(data ?? []);

  if (!parsedRows.success) {
    console.error("Invitation guest list validation failed");
    return null;
  }

  const guests: InvitationGuest[] = [];

  for (const guest of parsedRows.data) {
    if (!isGuestDistributionStatus(guest.distribution_status)) {
      console.error("Invitation guest list contains an invalid distribution status");
      return null;
    }

    guests.push({
      id: guest.id,
      name: guest.name,
      category: guest.category,
      phoneNumber: guest.phone_number,
      distributionStatus: guest.distribution_status,
      distributionStatusUpdatedAt: guest.distribution_status_updated_at,
      rsvpStatus: guest.rsvp?.attendance_status ?? null,
      rsvpGuestCount: guest.rsvp?.guest_count ?? null,
    });
  }

  return guests;
}

export async function getInvitationGuest(
  supabase: SupabaseServerClient,
  invitationId: string,
  guestId: string,
): Promise<GuestLookupResult> {
  const { data, error } = await supabase
    .from("guests")
    .select("id, name, category, phone_number")
    .eq("invitation_id", invitationId)
    .eq("id", guestId)
    .maybeSingle();

  if (error) {
    console.error("Invitation guest lookup failed", error.code);
    return { status: "error" };
  }

  if (!data) {
    return { status: "not-found" };
  }

  return {
    status: "found",
    guest: {
      id: data.id,
      name: data.name,
      category: data.category,
      phoneNumber: data.phone_number,
    },
  };
}

export async function getInvitationGuestToken(
  supabase: SupabaseServerClient,
  invitationId: string,
  guestId: string,
): Promise<GuestTokenLookupResult> {
  const { data, error } = await supabase
    .from("guests")
    .select("guest_token")
    .eq("invitation_id", invitationId)
    .eq("id", guestId)
    .maybeSingle();

  if (error) {
    console.error("Invitation guest token lookup failed", error.code);
    return { status: "error" };
  }

  if (!data) {
    return { status: "not-found" };
  }

  return { status: "found", token: data.guest_token };
}

export async function getInvitationGuestWhatsAppDetails(
  supabase: SupabaseServerClient,
  invitationId: string,
  guestId: string,
): Promise<GuestWhatsAppLookupResult> {
  const { data: guest, error: guestError } = await supabase
    .from("guests")
    .select("name, phone_number, guest_token")
    .eq("invitation_id", invitationId)
    .eq("id", guestId)
    .maybeSingle();

  if (guestError) {
    console.error("Invitation guest WhatsApp lookup failed", guestError.code);
    return { status: "error" };
  }

  if (!guest) {
    return { status: "not-found" };
  }

  if (!guest.phone_number) {
    return { status: "missing-phone" };
  }

  const { data: couple, error: coupleError } = await supabase
    .from("couples")
    .select("groom_name, bride_name")
    .eq("invitation_id", invitationId)
    .maybeSingle();

  if (coupleError) {
    console.error("Invitation couple name lookup failed", coupleError.code);
    return { status: "error" };
  }

  return {
    status: "found",
    guest: {
      name: guest.name,
      phoneNumber: guest.phone_number,
      token: guest.guest_token,
    },
    couple: couple
      ? { groomName: couple.groom_name, brideName: couple.bride_name }
      : null,
  };
}

export async function listInvitationGuestsForExport(
  supabase: SupabaseServerClient,
  invitationId: string,
): Promise<GuestCsvLookupResult> {
  const { data, error } = await supabase
    .from("guests")
    .select(
      "name, phone_number, category, distribution_status, guest_token",
    )
    .eq("invitation_id", invitationId)
    .order("name", { ascending: true });

  if (error) {
    console.error("Invitation guest CSV query failed", error.code);
    return { status: "error" };
  }

  const guests: Extract<
    GuestCsvLookupResult,
    { status: "found" }
  >["guests"] = [];

  for (const guest of data ?? []) {
    if (!isGuestDistributionStatus(guest.distribution_status)) {
      console.error("Invitation guest CSV contains an invalid distribution status");
      return { status: "error" };
    }

    guests.push({
      name: guest.name,
      phoneNumber: guest.phone_number,
      category: guest.category,
      distributionStatus: guest.distribution_status,
      token: guest.guest_token,
    });
  }

  return { status: "found", guests };
}

export async function createInvitationGuest(
  supabase: SupabaseServerClient,
  invitationId: string,
  values: GuestMutationValues,
): Promise<GuestMutationResult> {
  const { error } = await supabase.from("guests").insert({
    invitation_id: invitationId,
    name: values.name,
    category: values.category,
    phone_number: values.phoneNumber,
    guest_token: randomBytes(32).toString("base64url"),
  });

  if (error) {
    console.error("Invitation guest insert failed", error.code);
    return { success: false, reason: "database", code: error.code };
  }

  return { success: true };
}

export async function updateInvitationGuest(
  supabase: SupabaseServerClient,
  invitationId: string,
  guestId: string,
  values: GuestMutationValues,
): Promise<GuestMutationResult> {
  const { data, error } = await supabase
    .from("guests")
    .update({
      name: values.name,
      category: values.category,
      phone_number: values.phoneNumber,
    })
    .eq("invitation_id", invitationId)
    .eq("id", guestId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Invitation guest update failed", error.code);
    return { success: false, reason: "database", code: error.code };
  }

  if (!data) {
    return { success: false, reason: "not-found" };
  }

  return { success: true };
}

export async function updateInvitationGuestDistributionStatus(
  supabase: SupabaseServerClient,
  invitationId: string,
  guestId: string,
  status: GuestDistributionStatus,
): Promise<GuestMutationResult> {
  const { data, error } = await supabase
    .from("guests")
    .update({
      distribution_status: status,
      distribution_status_updated_at: new Date().toISOString(),
    })
    .eq("invitation_id", invitationId)
    .eq("id", guestId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Guest distribution status update failed", error.code);
    return { success: false, reason: "database", code: error.code };
  }

  if (!data) {
    return { success: false, reason: "not-found" };
  }

  return { success: true };
}

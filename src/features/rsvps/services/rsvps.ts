import "server-only";

import { z } from "zod";
import type { createClient } from "@/lib/supabase/server";
import { RSVP_STATUSES, type InvitationRsvp } from "../types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

const invitationRsvpRowsSchema = z.array(
  z.object({
    id: z.string().uuid(),
    attendance_status: z.enum(RSVP_STATUSES),
    guest_count: z.number().int().nonnegative(),
    message: z.string().nullable(),
    submitted_at: z.string().min(1),
    guest: z.object({
      name: z.string().trim().min(1),
      invitation_id: z.string().uuid(),
    }),
  }),
);

export async function listInvitationRsvps(
  supabase: SupabaseServerClient,
  invitationId: string,
): Promise<InvitationRsvp[] | null> {
  const { data, error } = await supabase
    .from("rsvps")
    .select(
      "id, attendance_status, guest_count, message, submitted_at, guest:guests!inner(name, invitation_id)",
    )
    .eq("guest.invitation_id", invitationId)
    .order("submitted_at", { ascending: false });

  if (error) {
    console.error("Invitation RSVP list query failed", error.code);
    return null;
  }

  const parsedRows = invitationRsvpRowsSchema.safeParse(data ?? []);

  if (!parsedRows.success) {
    console.error("Invitation RSVP list validation failed");
    return null;
  }

  return parsedRows.data.map(({ guest, ...rsvp }) => ({
    ...rsvp,
    guest_name: guest.name,
  }));
}

import "server-only";

import type { createClient } from "@/lib/supabase/server";
import { RSVP_STATUSES, type RsvpStatus } from "@/features/rsvps/types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;
type ExactCountResult = {
  count: number | null;
  error: { code: string } | null;
};

export type DashboardStatistics = {
  totalInvitations: number;
  publishedInvitations: number;
  totalGuests: number;
  invitationsSent: number;
  totalRsvpResponses: number;
  rsvpBreakdown: Array<{ status: RsvpStatus; count: number }>;
};

async function countRows(
  label: string,
  query: PromiseLike<ExactCountResult>,
): Promise<number | null> {
  const { count, error } = await query;

  if (error) {
    console.error(`Dashboard ${label} count query failed`, error.code);
    return null;
  }

  if (count === null) {
    console.error(`Dashboard ${label} count query returned no exact count`);
    return null;
  }

  return count;
}

export async function getDashboardStatistics(
  supabase: SupabaseServerClient,
): Promise<DashboardStatistics | null> {
  const [
    totalInvitations,
    publishedInvitations,
    totalGuests,
    invitationsSent,
    totalRsvpResponses,
    rsvpBreakdownCounts,
  ] = await Promise.all([
    countRows(
      "total invitations",
      supabase.from("invitations").select("id", {
        count: "exact",
        head: true,
      }),
    ),
    countRows(
      "published invitations",
      supabase
        .from("invitations")
        .select("id", { count: "exact", head: true })
        .eq("status", "published"),
    ),
    countRows(
      "total guests",
      supabase.from("guests").select("id", { count: "exact", head: true }),
    ),
    countRows(
      "sent guest invitations",
      supabase
        .from("guests")
        .select("id", { count: "exact", head: true })
        .eq("distribution_status", "sent"),
    ),
    countRows(
      "RSVP responses",
      supabase.from("rsvps").select("id", { count: "exact", head: true }),
    ),
    Promise.all(
      RSVP_STATUSES.map(async (status) => ({
        status,
        count: await countRows(
          `RSVP ${status}`,
          supabase
            .from("rsvps")
            .select("id", { count: "exact", head: true })
            .eq("attendance_status", status),
        ),
      })),
    ),
  ]);

  if (
    typeof totalInvitations !== "number" ||
    typeof publishedInvitations !== "number" ||
    typeof totalGuests !== "number" ||
    typeof invitationsSent !== "number" ||
    typeof totalRsvpResponses !== "number"
  ) {
    return null;
  }

  const rsvpBreakdown = rsvpBreakdownCounts.flatMap(({ status, count }) =>
    typeof count === "number" ? [{ status, count }] : [],
  );

  if (rsvpBreakdown.length !== RSVP_STATUSES.length) {
    return null;
  }

  return {
    totalInvitations,
    publishedInvitations,
    totalGuests,
    invitationsSent,
    totalRsvpResponses,
    rsvpBreakdown,
  };
}

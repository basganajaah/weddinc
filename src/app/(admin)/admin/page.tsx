import Link from "next/link";
import { Plus } from "lucide-react";
import { InvitationList } from "@/features/invitations/components/invitation-list";
import { listInvitations } from "@/features/invitations/services/invitations";
import { requireAdmin } from "@/features/auth/authorization";
import { getDashboardStatistics } from "@/features/dashboard/services/dashboard-statistics";
import type { RsvpStatus } from "@/features/rsvps/types";
import { OneTimeNotice } from "@/components/admin/one-time-notice";

type AdminPageProps = {
  searchParams: Promise<{ notice?: string | string[] }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const [{ supabase }, query] = await Promise.all([
    requireAdmin(),
    searchParams,
  ]);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user?.id)
    .single();
  const adminName = profile ? `${profile.full_name}` : "Admin";
  const [invitations, statistics] = await Promise.all([
    listInvitations(supabase),
    getDashboardStatistics(supabase),
  ]);
  const notice = Array.isArray(query.notice) ? query.notice[0] : query.notice;
  const successMessage =
    notice === "created"
      ? "Invitation created."
      : notice === "updated"
        ? "Invitation updated."
        : null;
  const rsvpStatusLabels: Record<RsvpStatus, string> = {
    attending: "Attending",
    not_attending: "Not attending",
    uncertain: "Uncertain",
  };
  const summaryStatistics: Array<{
    label: string;
    value: number;
    description?: string;
  }> =
    statistics === null
      ? []
      : [
          {
            label: "Total Invitations",
            value: statistics.totalInvitations,
          },
          {
            label: "Published Invitations",
            value: statistics.publishedInvitations,
          },
          { label: "Total Guests", value: statistics.totalGuests },
          {
            label: "Invitations Sent",
            value: statistics.invitationsSent,
            description: "Guests manually marked as sent",
          },
          {
            label: "RSVP Responses",
            value: statistics.totalRsvpResponses,
          },
        ];

  return (
    <section aria-labelledby="invitations-title" className="space-y-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Welcome back, {adminName}
          </p>
          <h1
            className="text-3xl font-semibold tracking-tight sm:text-4xl"
            id="invitations-title"
          >
            Invitations
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Create and manage wedding invitations for your couples.
          </p>
        </div>

        <Link
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          href="/admin/invitations/new"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          New invitation
        </Link>
      </header>

      <OneTimeNotice message={successMessage} notice={notice ?? null} />

      {statistics === null ? (
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          Dashboard statistics could not be loaded. Please try again.
        </div>
      ) : (
        <section
          aria-labelledby="dashboard-statistics-title"
          className="space-y-4"
        >
          <h2
            className="text-xl font-semibold tracking-tight text-foreground"
            id="dashboard-statistics-title"
          >
            Dashboard overview
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {summaryStatistics.map(({ label, value, description }) => (
              <article
                className="rounded-card border border-border bg-surface p-5 shadow-panel"
                key={label}
              >
                <h3 className="text-sm font-medium text-muted-foreground">
                  {label}
                </h3>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
                  {value.toLocaleString("en-US")}
                </p>
                {description && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {description}
                  </p>
                )}
              </article>
            ))}
          </div>

          <section
            aria-labelledby="rsvp-breakdown-title"
            className="rounded-card border border-border bg-surface p-5 shadow-panel"
          >
            <h3
              className="text-base font-semibold text-foreground"
              id="rsvp-breakdown-title"
            >
              RSVP Breakdown
            </h3>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              {statistics.rsvpBreakdown.map(({ status, count }) => (
                <div
                  className="flex items-center justify-between gap-3 rounded-control border border-border bg-surface-muted px-4 py-3"
                  key={status}
                >
                  <dt className="text-sm text-muted-foreground">
                    {rsvpStatusLabels[status]}
                  </dt>
                  <dd className="text-lg font-semibold text-foreground">
                    {count.toLocaleString("en-US")}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </section>
      )}

      {invitations === null ? (
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          Invitations could not be loaded. Please try again.
        </div>
      ) : (
        <InvitationList invitations={invitations} />
      )}
    </section>
  );
}

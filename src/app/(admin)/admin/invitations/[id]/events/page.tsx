import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { requireAdmin } from "@/features/auth/authorization";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { EventList } from "@/features/events/components/event-list";
import { listInvitationEvents } from "@/features/events/services/events";
import { OneTimeNotice } from "@/components/admin/one-time-notice";

type InvitationEventsPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string | string[] }>;
};

export default async function InvitationEventsPage({
  params,
  searchParams,
}: InvitationEventsPageProps) {
  const [{ id }, { supabase }, query] = await Promise.all([
    params,
    requireAdmin(),
    searchParams,
  ]);
  const parsedId = invitationIdSchema.safeParse(id);

  if (!parsedId.success) {
    notFound();
  }

  const invitation = await getInvitationForEdit(supabase, parsedId.data);

  if (invitation.status === "not-found") {
    notFound();
  }

  const invitationTitle =
    invitation.status === "found" ? invitation.invitation.title : null;
  const events =
    invitation.status === "found"
      ? await listInvitationEvents(supabase, parsedId.data)
      : null;
  const notice = Array.isArray(query.notice) ? query.notice[0] : query.notice;
  const successMessage =
    notice === "created"
      ? "Event created."
      : notice === "updated"
        ? "Event updated."
        : null;

  return (
    <section aria-labelledby="invitation-events-title" className="space-y-8">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        href="/admin"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to invitations
      </Link>

      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Invitation management
          </p>
          <h1
            className="text-3xl font-semibold tracking-tight sm:text-4xl"
            id="invitation-events-title"
          >
            Events
          </h1>
          {invitationTitle && (
            <p className="text-muted-foreground">For {invitationTitle}</p>
          )}
        </div>

        {invitationTitle && (
          <Link
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            href={`/admin/invitations/${parsedId.data}/events/new`}
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            New event
          </Link>
        )}
      </header>

      <OneTimeNotice message={successMessage} notice={notice ?? null} />

      {invitation.status === "error" || events === null ? (
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          Events could not be loaded. Please try again.
        </div>
      ) : (
        <EventList events={events} invitationId={parsedId.data} />
      )}
    </section>
  );
}

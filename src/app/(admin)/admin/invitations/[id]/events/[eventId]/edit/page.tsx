import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/features/auth/authorization";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { EventForm } from "@/features/events/components/event-form";
import { updateInvitationEventAction } from "@/features/events/actions";
import { getInvitationEvent } from "@/features/events/services/events";
import { eventIdSchema } from "@/features/events/schemas/event-schema";

type EditEventPageProps = {
  params: Promise<{ id: string; eventId: string }>;
};

export default async function EditEventPage({ params }: EditEventPageProps) {
  const [{ id, eventId }, { supabase }] = await Promise.all([
    params,
    requireAdmin(),
  ]);
  const parsedInvitationId = invitationIdSchema.safeParse(id);
  const parsedEventId = eventIdSchema.safeParse(eventId);

  if (!parsedInvitationId.success || !parsedEventId.success) {
    notFound();
  }

  const invitation = await getInvitationForEdit(
    supabase,
    parsedInvitationId.data,
  );

  if (invitation.status === "not-found") {
    notFound();
  }

  if (invitation.status === "error") {
    return (
      <section aria-labelledby="edit-event-title" className="space-y-6">
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          href={`/admin/invitations/${parsedInvitationId.data}/events`}
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to events
        </Link>
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          <h1 className="font-semibold" id="edit-event-title">
            Invitation unavailable
          </h1>
          <p className="mt-2">
            This invitation could not be loaded. Please try again.
          </p>
        </div>
      </section>
    );
  }

  const eventResult = await getInvitationEvent(
    supabase,
    parsedInvitationId.data,
    parsedEventId.data,
  );

  if (eventResult.status === "not-found") {
    notFound();
  }

  if (eventResult.status === "error") {
    return (
      <section aria-labelledby="edit-event-title" className="space-y-6">
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          href={`/admin/invitations/${parsedInvitationId.data}/events`}
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to events
        </Link>
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          <h1 className="font-semibold" id="edit-event-title">
            Event unavailable
          </h1>
          <p className="mt-2">
            This event could not be loaded. Please try again.
          </p>
        </div>
      </section>
    );
  }

  const event = eventResult.event;
  const updateAction = updateInvitationEventAction.bind(
    null,
    parsedInvitationId.data,
    parsedEventId.data,
  );

  return (
    <section aria-labelledby="edit-event-title" className="space-y-6">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        href={`/admin/invitations/${parsedInvitationId.data}/events`}
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to events
      </Link>

      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
          Event management
        </p>
        <h1 className="text-3xl font-semibold tracking-tight" id="edit-event-title">
          Edit event
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Update event details for {invitation.invitation.title}.
        </p>
      </header>

      <EventForm
        action={updateAction}
        initialValues={event}
        invitationId={parsedInvitationId.data}
        invitationTitle={invitation.invitation.title}
        key={event.id}
        mode="edit"
      />
    </section>
  );
}

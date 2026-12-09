import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/features/auth/authorization";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { updateInvitationGuestAction } from "@/features/guests/actions";
import { GuestForm } from "@/features/guests/components/guest-form";
import { guestIdSchema } from "@/features/guests/schemas/guest-schema";
import { getInvitationGuest } from "@/features/guests/services/guests";

type EditGuestPageProps = {
  params: Promise<{ id: string; guestId: string }>;
};

export default async function EditGuestPage({ params }: EditGuestPageProps) {
  const [{ id, guestId }, { supabase }] = await Promise.all([
    params,
    requireAdmin(),
  ]);
  const parsedInvitationId = invitationIdSchema.safeParse(id);
  const parsedGuestId = guestIdSchema.safeParse(guestId);

  if (!parsedInvitationId.success || !parsedGuestId.success) {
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
      <section aria-labelledby="edit-guest-title" className="space-y-6">
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          href={`/admin/invitations/${parsedInvitationId.data}/guests`}
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to guests
        </Link>
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          <h1 className="font-semibold" id="edit-guest-title">
            Invitation unavailable
          </h1>
          <p className="mt-2">
            This invitation could not be loaded. Please try again.
          </p>
        </div>
      </section>
    );
  }

  const guestResult = await getInvitationGuest(
    supabase,
    parsedInvitationId.data,
    parsedGuestId.data,
  );

  if (guestResult.status === "not-found") {
    notFound();
  }

  if (guestResult.status === "error") {
    return (
      <section aria-labelledby="edit-guest-title" className="space-y-6">
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          href={`/admin/invitations/${parsedInvitationId.data}/guests`}
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to guests
        </Link>
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          <h1 className="font-semibold" id="edit-guest-title">
            Guest unavailable
          </h1>
          <p className="mt-2">This guest could not be loaded. Please try again.</p>
        </div>
      </section>
    );
  }

  const updateAction = updateInvitationGuestAction.bind(
    null,
    parsedInvitationId.data,
    parsedGuestId.data,
  );

  return (
    <section aria-labelledby="edit-guest-title" className="space-y-6">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        href={`/admin/invitations/${parsedInvitationId.data}/guests`}
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to guests
      </Link>

      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
          Guest management
        </p>
        <h1 className="text-3xl font-semibold tracking-tight" id="edit-guest-title">
          Edit guest
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Update guest details for {invitation.invitation.title}.
        </p>
      </header>

      <GuestForm
        action={updateAction}
        initialValues={guestResult.guest}
        invitationId={parsedInvitationId.data}
        key={guestResult.guest.id}
        mode="edit"
      />
    </section>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/features/auth/authorization";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { createInvitationGuestAction } from "@/features/guests/actions";
import { GuestForm } from "@/features/guests/components/guest-form";

type NewGuestPageProps = {
  params: Promise<{ id: string }>;
};

export default async function NewGuestPage({ params }: NewGuestPageProps) {
  const [{ id }, { supabase }] = await Promise.all([params, requireAdmin()]);
  const parsedId = invitationIdSchema.safeParse(id);

  if (!parsedId.success) {
    notFound();
  }

  const invitation = await getInvitationForEdit(supabase, parsedId.data);

  if (invitation.status === "not-found") {
    notFound();
  }

  if (invitation.status === "error") {
    return (
      <section aria-labelledby="new-guest-title" className="space-y-6">
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          href={`/admin/invitations/${parsedId.data}/guests`}
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to guests
        </Link>
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          <h1 className="font-semibold" id="new-guest-title">
            Invitation unavailable
          </h1>
          <p className="mt-2">
            This invitation could not be loaded. Please try again.
          </p>
        </div>
      </section>
    );
  }

  const createAction = createInvitationGuestAction.bind(null, parsedId.data);

  return (
    <section aria-labelledby="new-guest-title" className="space-y-6">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        href={`/admin/invitations/${parsedId.data}/guests`}
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to guests
      </Link>

      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
          Guest management
        </p>
        <h1 className="text-3xl font-semibold tracking-tight" id="new-guest-title">
          Add guest
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Add a guest to {invitation.invitation.title}.
        </p>
      </header>

      <GuestForm
        action={createAction}
        invitationId={parsedId.data}
        mode="create"
      />
    </section>
  );
}

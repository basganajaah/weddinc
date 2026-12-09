import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { requireAdmin } from "@/features/auth/authorization";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { GuestList } from "@/features/guests/components/guest-list";
import { listInvitationGuests } from "@/features/guests/services/guests";
import { OneTimeNotice } from "@/components/admin/one-time-notice";

type InvitationGuestsPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string | string[] }>;
};

export default async function InvitationGuestsPage({
  params,
  searchParams,
}: InvitationGuestsPageProps) {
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

  const guests =
    invitation.status === "found"
      ? await listInvitationGuests(supabase, parsedId.data)
      : null;
  const notice = Array.isArray(query.notice) ? query.notice[0] : query.notice;
  const successMessage =
    notice === "created"
      ? "Guest created."
      : notice === "updated"
        ? "Guest updated."
        : null;

  return (
    <section aria-labelledby="invitation-guests-title" className="space-y-8">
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
            id="invitation-guests-title"
          >
            Guests
          </h1>
          {invitation.status === "found" && (
            <p className="text-muted-foreground">
              For {invitation.invitation.title}
            </p>
          )}
        </div>

        {invitation.status === "found" && (
          <Link
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            href={`/admin/invitations/${parsedId.data}/guests/new`}
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add guest
          </Link>
        )}
      </header>

      <OneTimeNotice message={successMessage} notice={notice ?? null} />

      {invitation.status === "error" || guests === null ? (
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          Guests could not be loaded. Please try again.
        </div>
      ) : (
        <GuestList guests={guests} invitationId={parsedId.data} />
      )}
    </section>
  );
}

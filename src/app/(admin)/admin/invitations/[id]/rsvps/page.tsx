import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Users } from "lucide-react";
import { requireAdmin } from "@/features/auth/authorization";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { RsvpList } from "@/features/rsvps/components/rsvp-list";
import { listInvitationRsvps } from "@/features/rsvps/services/rsvps";
import { getServerLocale } from "@/lib/i18n/server";

type InvitationRsvpsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function InvitationRsvpsPage({
  params,
}: InvitationRsvpsPageProps) {
  const [{ id }, { supabase }, locale] = await Promise.all([
    params,
    requireAdmin(),
    getServerLocale(),
  ]);
  const isEn = locale === "en";
  const parsedId = invitationIdSchema.safeParse(id);

  if (!parsedId.success) {
    notFound();
  }

  const invitation = await getInvitationForEdit(supabase, parsedId.data);

  if (invitation.status === "not-found") {
    notFound();
  }

  const responses =
    invitation.status === "found"
      ? await listInvitationRsvps(supabase, parsedId.data)
      : null;

  return (
    <section aria-labelledby="invitation-rsvps-title" className="space-y-8">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        href="/admin"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        {isEn ? "Back to invitations" : "Kembali ke daftar undangan"}
      </Link>

      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {isEn ? "Invitation management" : "Manajemen undangan"}
          </p>
          <h1
            className="text-3xl font-semibold tracking-tight sm:text-4xl"
            id="invitation-rsvps-title"
          >
            {isEn ? "RSVP responses" : "Respons RSVP"}
          </h1>
          {invitation.status === "found" && (
            <p className="text-muted-foreground">
              {isEn
                ? `For ${invitation.invitation.title}`
                : `Untuk ${invitation.invitation.title}`}
            </p>
          )}
        </div>

        {invitation.status === "found" && (
          <Link
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
            href={`/admin/invitations/${parsedId.data}/guests`}
          >
            <Users aria-hidden="true" className="h-4 w-4" />
            {isEn ? "Manage guests" : "Kelola tamu"}
          </Link>
        )}
      </header>

      {invitation.status === "error" || responses === null ? (
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          RSVP responses could not be loaded. Please try again.
        </div>
      ) : (
        <RsvpList responses={responses} />
      )}
    </section>
  );
}

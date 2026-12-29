import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/features/auth/authorization";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { WishModerationList } from "@/features/wishes/components/wish-moderation-list";
import { listInvitationWishes } from "@/features/wishes/services/wishes";
import { getServerLocale } from "@/lib/i18n/server";

type InvitationWishesPageProps = {
  params: Promise<{ id: string }>;
};

export default async function InvitationWishesPage({
  params,
}: InvitationWishesPageProps) {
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

  const wishes =
    invitation.status === "found"
      ? await listInvitationWishes(supabase, parsedId.data)
      : null;

  return (
    <section aria-labelledby="invitation-wishes-title" className="space-y-8">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        href={`/admin/invitations/${parsedId.data}/guests`}
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        {isEn ? "Back to guests" : "Kembali ke daftar tamu"}
      </Link>

      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {isEn ? "Invitation management" : "Manajemen undangan"}
        </p>
        <h1
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
          id="invitation-wishes-title"
        >
          {isEn ? "Wishes" : "Ucapan & Doa"}
        </h1>
        {invitation.status === "found" && (
          <p className="text-muted-foreground">
            {isEn
              ? `Review wishes for ${invitation.invitation.title}.`
              : `Tinjau ucapan untuk ${invitation.invitation.title}.`}
          </p>
        )}
      </header>

      {invitation.status === "error" || wishes === null ? (
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          Wishes could not be loaded. Please try again.
        </div>
      ) : (
        <WishModerationList
          invitationId={parsedId.data}
          wishes={wishes}
        />
      )}
    </section>
  );
}

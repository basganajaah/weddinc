import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/features/auth/authorization";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { InvitationMediaManager } from "@/features/media/components/invitation-media-manager";
import { listInvitationMedia } from "@/features/media/services/media";
import { getServerLocale } from "@/lib/i18n/server";

type InvitationMediaPageProps = {
  params: Promise<{ id: string }>;
};

export default async function InvitationMediaPage({
  params,
}: InvitationMediaPageProps) {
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

  if (invitation.status === "error") {
    return (
      <section className="space-y-5">
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground hover:text-foreground"
          href={`/admin/invitations/${parsedId.data}/edit`}
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to invitation
        </Link>
        <p className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive" role="alert">
          Invitation photos could not be loaded. Please try again.
        </p>
      </section>
    );
  }

  const mediaResult = await listInvitationMedia(supabase, invitation.invitation.id);

  return (
    <section aria-labelledby="invitation-media-title" className="space-y-8">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground hover:text-foreground"
        href={`/admin/invitations/${parsedId.data}/edit`}
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        {isEn ? "Back to invitation" : "Kembali ke undangan"}
      </Link>

      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {isEn ? "Invitation management" : "Manajemen undangan"}
        </p>
        <h1
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
          id="invitation-media-title"
        >
          {isEn ? "Photos" : "Foto & Galeri"}
        </h1>
        <p className="text-muted-foreground">
          {isEn
            ? `Manage gallery images for ${invitation.invitation.title}.`
            : `Kelola foto galeri untuk ${invitation.invitation.title}.`}
        </p>
      </header>

      {mediaResult.status === "error" ? (
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          Invitation photos could not be loaded. Check the media storage
          migration and try again.
        </div>
      ) : (
        <InvitationMediaManager
          invitationId={parsedId.data}
          media={mediaResult.media}
        />
      )}
    </section>
  );
}

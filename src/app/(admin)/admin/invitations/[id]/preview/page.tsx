import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { requireAdmin } from "@/features/auth/authorization";
import { buildAdminPreviewSlots } from "@/features/invitations/components/admin-preview-slots";
import { AdminPreviewTabs } from "@/features/invitations/components/admin-preview-tabs";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { getAdminInvitationPreview } from "@/features/invitations/services/invitation-preview";
import { InvitationExperience } from "@/features/themes/engines/invitation-experience";
import { getAdminTranslations } from "@/features/admin/i18n/admin-translations";
import { getServerLocale } from "@/lib/i18n/server";

type InvitationPreviewPageProps = {
  params: Promise<{ id: string }>;
};

export default async function InvitationPreviewPage({
  params,
}: InvitationPreviewPageProps) {
  const [{ id }, { supabase }, locale] = await Promise.all([
    params,
    requireAdmin(),
    getServerLocale(),
  ]);
  const isEn = locale === "en";
  const t = getAdminTranslations(locale);
  const parsedId = invitationIdSchema.safeParse(id);

  if (!parsedId.success) {
    notFound();
  }

  const result = await getAdminInvitationPreview(supabase, parsedId.data);

  if (result.status === "not-found") {
    notFound();
  }

  if (result.status === "error") {
    return (
      <section aria-labelledby="invitation-preview-title" className="space-y-6">
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          href={`/admin/invitations/${parsedId.data}/edit`}
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to invitation
        </Link>
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          <h1 className="font-semibold" id="invitation-preview-title">
            Preview unavailable
          </h1>
          <p className="mt-2">
            Saved invitation content could not be loaded. Please try again.
          </p>
          {result.validationIssues && (
            <details className="mt-4 text-xs">
              <summary className="cursor-pointer font-medium">Validation issues</summary>
              <pre className="mt-2 overflow-auto max-h-48">{JSON.stringify(result.validationIssues, null, 2)}</pre>
            </details>
          )}
        </div>
      </section>
    );
  }

  const statusLabel = t.common.status[result.invitationStatus];
  const { rsvpContent, wishesContent } = buildAdminPreviewSlots(
    result.invitation,
  );

  return (
    <section aria-labelledby="invitation-preview-title" className="space-y-5">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        href={`/admin/invitations/${parsedId.data}/edit`}
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        {isEn ? "Back to invitation" : "Kembali ke undangan"}
      </Link>

      <div className="rounded-card border border-primary/30 bg-surface p-5 shadow-panel">
        <div className="flex flex-wrap items-center gap-2">
          <Eye aria-hidden="true" className="h-4 w-4 text-primary" />
          <h1 className="font-semibold" id="invitation-preview-title">
            {isEn ? "Admin preview" : "Pratinjau admin"}
          </h1>
          <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {statusLabel}
          </span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {isEn
            ? "This preview uses saved invitation data and is visible only to administrators. Public access follows the invitation status above."
            : "Pratinjau ini menggunakan data undangan tersimpan dan hanya terlihat oleh admin. Akses publik mengikuti status undangan di atas."}
        </p>
      </div>

      <AdminPreviewTabs
        desktopPreview={
          <InvitationExperience
            guest={null}
            invitation={result.invitation}
            mode="admin-preview"
            rsvpContent={rsvpContent}
            wishesContent={wishesContent}
          />
        }
        invitationId={parsedId.data}
        invitationTitle={result.invitation.title}
      />
    </section>
  );
}

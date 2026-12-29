import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Eye,
  Image as ImageIcon,
  MinusCircle,
} from "lucide-react";
import { CoupleForm } from "@/features/couples/components/couple-form";
import { saveInvitationCoupleAction } from "@/features/couples/actions";
import { OneTimeNotice } from "@/components/admin/one-time-notice";
import { requireAdmin } from "@/features/auth/authorization";
import { InvitationForm } from "@/features/invitations/components/invitation-form";
import { InvitationSettingsForm } from "@/features/invitations/components/invitation-settings-form";
import { PublicationControls } from "@/features/invitations/components/publication-controls";
import { updateInvitationAction } from "@/features/invitations/actions";
import { saveInvitationSettingsAction } from "@/features/invitations/content-actions";
import {
  publishInvitationAction,
  unpublishInvitationAction,
} from "@/features/invitations/publication-actions";
import {
  invitationFormSchema,
  invitationIdSchema,
} from "@/features/invitations/schemas/invitation-schema";
import { getInvitationContentForEdit } from "@/features/invitations/services/invitation-content";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { evaluateInvitationPublishReadiness } from "@/features/invitations/services/publication-readiness";
import { listInvitationThemeOptions } from "@/features/themes/services/themes";
import { getAdminTranslations } from "@/features/admin/i18n/admin-translations";
import { getServerLocale } from "@/lib/i18n/server";

type EditInvitationPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string | string[] }>;
};

export default async function EditInvitationPage({
  params,
  searchParams,
}: EditInvitationPageProps) {
  const [{ id }, { supabase }, query, locale] = await Promise.all([
    params,
    requireAdmin(),
    searchParams,
    getServerLocale(),
  ]);
  const isEn = locale === "en";
  const t = getAdminTranslations(locale);
  const parsedId = invitationIdSchema.safeParse(id);

  if (!parsedId.success) {
    notFound();
  }

  const result = await getInvitationForEdit(supabase, parsedId.data);

  if (result.status === "not-found") {
    notFound();
  }

  if (result.status === "error") {
    return (
      <section aria-labelledby="edit-invitation-title" className="space-y-6">
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          href="/admin"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to invitations
        </Link>
        <div
          className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive"
          role="alert"
        >
          <h1 className="font-semibold" id="edit-invitation-title">
            Invitation unavailable
          </h1>
          <p className="mt-2">
            This invitation could not be loaded. Please try again.
          </p>
        </div>
      </section>
    );
  }

  const invitation = result.invitation;
  const [content, themeResult] = await Promise.all([
    getInvitationContentForEdit(supabase, invitation.id),
    listInvitationThemeOptions(supabase, invitation.theme_id),
  ]);

  if (content.status === "error") {
    return (
      <section aria-labelledby="edit-invitation-title" className="space-y-6">
        <h1 className="text-3xl font-semibold" id="edit-invitation-title">
          Invitation content unavailable
        </h1>
        <p className="rounded-card border border-destructive/30 bg-surface p-6 text-sm text-destructive">
          Invitation content could not be loaded. Please try again.
        </p>
      </section>
    );
  }

  const updateAction = updateInvitationAction.bind(null, invitation.id);
  const coupleAction = saveInvitationCoupleAction.bind(null, invitation.id);
  const settingsAction = saveInvitationSettingsAction.bind(null, invitation.id);
  const publishAction = publishInvitationAction.bind(null, invitation.id);
  const unpublishAction = unpublishInvitationAction.bind(null, invitation.id);
  const notice = Array.isArray(query.notice) ? query.notice[0] : query.notice;
  const noticeMessages: Record<string, string> = isEn
    ? {
        "couple-saved": "Couple details saved.",
        "settings-saved": "Invitation settings saved.",
        published: "Invitation published.",
        unpublished: "Invitation unpublished.",
        "not-ready":
          "Complete the required invitation details before publishing.",
        archived: "Archived invitations cannot be published or unpublished.",
        "status-changed":
          "The invitation status changed. Review it and try again.",
        "publication-error":
          "Unable to update publication status. Please try again.",
        updated: "Invitation updated.",
      }
    : {
        "couple-saved": "Data mempelai berhasil disimpan.",
        "settings-saved": "Pengaturan undangan berhasil disimpan.",
        published: "Undangan berhasil diterbitkan.",
        unpublished: "Publikasi undangan berhasil dibatalkan.",
        "not-ready":
          "Lengkapi data undangan yang wajib diisi sebelum menerbitkan.",
        archived: "Undangan yang diarsipkan tidak dapat diterbitkan atau dibatalkan.",
        "status-changed":
          "Status undangan berubah. Periksa kembali lalu coba lagi.",
        "publication-error":
          "Gagal memperbarui status publikasi. Silakan coba lagi.",
        updated: "Undangan berhasil diperbarui.",
      };
  const successMessage = notice ? (noticeMessages[notice] ?? null) : null;
  const themes = themeResult.status === "success" ? themeResult.themes : [];
  const selectedTheme = invitation.theme_id
    ? themes.find((theme) => theme.id === invitation.theme_id)
    : undefined;
  const invitationReady = invitationFormSchema.safeParse({
    title: invitation.title,
    slug: invitation.slug,
    theme_id: invitation.theme_id ?? "",
  }).success;
  const readiness = evaluateInvitationPublishReadiness(
    invitation,
    content.couple,
    selectedTheme?.is_active === true,
  );
  const canPublish = themeResult.status === "success" && readiness.ready;
  const settingsFormValues = {
    language: content.settings.language,
    show_countdown: content.settings.show_countdown,
    show_gallery: content.settings.show_gallery,
    show_rsvp: content.settings.show_rsvp,
    show_wishes: content.settings.show_wishes,
    show_gift: content.settings.show_gift,
    background_music_url: content.settings.background_music_url,
    music_title: content.settings.music_title,
    music_artist: content.settings.music_artist,
    music_lyric_excerpt: content.settings.music_lyric_excerpt,
    giftInformation: content.settings.giftInformation,
  };
  const readinessItems = [
    {
      label: isEn ? "Invitation title and URL" : "Judul dan tautan undangan",
      ready: invitationReady,
    },
    {
      label: isEn ? "Complete couple details" : "Data mempelai lengkap",
      ready: readiness.coupleComplete,
    },
    {
      label: isEn ? "Active invitation theme" : "Tema undangan aktif",
      ready: themeResult.status === "success" && readiness.activeTheme,
      failedToLoad: themeResult.status === "error",
    },
  ];

  return (
    <section aria-labelledby="edit-invitation-title" className="space-y-10">
      <div className="space-y-6">
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          href="/admin"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {isEn ? "Back to invitations" : "Kembali ke daftar undangan"}
        </Link>

        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
              {isEn ? "Invitation management" : "Manajemen undangan"}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <h1
                className="text-3xl font-semibold tracking-tight"
                id="edit-invitation-title"
              >
                {t.subpages.editInvitationTitle}
              </h1>
              <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {t.common.status[invitation.status]}
              </span>
            </div>
            <p className="max-w-2xl text-muted-foreground">
              {isEn
                ? "Manage the saved wedding details, preview the invitation, and control public access."
                : "Kelola detail pernikahan tersimpan, pratinjau undangan, dan atur akses publik."}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
              href={`/admin/invitations/${invitation.id}/preview`}
            >
              <Eye aria-hidden="true" className="h-4 w-4" />
              {isEn ? "Preview invitation" : "Pratinjau undangan"}
            </Link>
            <Link
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
              href={`/admin/invitations/${invitation.id}/media`}
            >
              <ImageIcon aria-hidden="true" className="h-4 w-4" />
              {isEn ? "Manage photos" : "Kelola foto"}
            </Link>
          </div>
        </header>

        <OneTimeNotice message={successMessage} notice={notice ?? null} />

        <InvitationForm
          action={updateAction}
          initialValues={{
            title: invitation.title,
            slug: invitation.slug,
            theme_id: invitation.theme_id,
          }}
          key={invitation.id}
          mode="edit"
          themeLoadError={themeResult.status === "error"}
          themes={themes}
        />
      </div>

      <section aria-labelledby="couple-details-heading" className="space-y-4">
        <header className="space-y-2">
          <h2 className="text-2xl font-semibold" id="couple-details-heading">
            {isEn ? "Couple details" : "Data mempelai"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isEn
              ? "Add the couple information shown on the invitation. Both names are required to publish."
              : "Lengkapi informasi mempelai yang ditampilkan pada undangan. Kedua nama wajib diisi untuk publikasi."}
          </p>
        </header>
        <CoupleForm
          action={coupleAction}
          initialPhotoUrls={content.couplePhotoUrls}
          initialValues={content.couple}
          invitationId={invitation.id}
        />
      </section>

      <section
        aria-labelledby="invitation-settings-heading"
        className="space-y-4"
      >
        <header className="space-y-2">
          <h2
            className="text-2xl font-semibold"
            id="invitation-settings-heading"
          >
            {isEn ? "Invitation settings" : "Pengaturan undangan"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isEn
              ? "Choose which existing invitation sections are enabled."
              : "Pilih bagian undangan mana saja yang ingin diaktifkan."}
          </p>
        </header>
        <InvitationSettingsForm
          action={settingsAction}
          initialValues={settingsFormValues}
          invitationId={invitation.id}
        />
      </section>

      <section aria-labelledby="wedding-events-heading" className="space-y-4">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold" id="wedding-events-heading">
              {isEn ? "Wedding events" : "Rangkaian acara"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {content.events.length === 0
                ? isEn
                  ? "No events have been added. Events are optional for publication in the current schema."
                  : "Belum ada acara ditambahkan. Acara bersifat opsional untuk publikasi."
                : isEn
                  ? `${content.events.length} ${content.events.length === 1 ? "event is" : "events are"} saved for this invitation.`
                  : `${content.events.length} acara tersimpan untuk undangan ini.`}
            </p>
          </div>
          <Link
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
            href={`/admin/invitations/${invitation.id}/events`}
          >
            <CalendarDays aria-hidden="true" className="h-4 w-4" />
            {isEn ? "Manage events" : "Kelola acara"}
          </Link>
        </header>

        {content.events.length > 0 && (
          <ul className="divide-y divide-border rounded-card border border-border bg-surface">
            {content.events.slice(0, 3).map((event) => (
              <li
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-4"
                key={event.id}
              >
                <span className="font-medium">{event.title}</span>
                <span className="text-sm text-muted-foreground">
                  {event.venue_name}
                </span>
              </li>
            ))}
            {content.events.length > 3 && (
              <li className="px-5 py-4 text-sm text-muted-foreground">
                {isEn
                  ? `${content.events.length - 3} more events`
                  : `${content.events.length - 3} acara lainnya`}
              </li>
            )}
          </ul>
        )}
      </section>

      <section
        aria-labelledby="publish-readiness-heading"
        className="space-y-5 rounded-card border border-border bg-surface p-6 shadow-panel sm:p-8"
      >
        <header className="space-y-2">
          <h2 className="text-2xl font-semibold" id="publish-readiness-heading">
            {isEn ? "Publish readiness" : "Kesiapan publikasi"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isEn
              ? "Confirm the required invitation details before making this page public."
              : "Pastikan seluruh data wajib lengkap sebelum undangan dibuka untuk publik."}
          </p>
        </header>

        {themeResult.status === "error" && (
          <p
            className="rounded-control border border-destructive/30 bg-surface-muted px-4 py-3 text-sm text-destructive"
            role="alert"
          >
            {isEn
              ? "Theme availability could not be verified. Try again before publishing."
              : "Ketersediaan tema gagal diverifikasi. Coba lagi sebelum menerbitkan."}
          </p>
        )}

        <ul className="space-y-3">
          {readinessItems.map((item) => (
            <li className="flex items-center gap-3 text-sm" key={item.label}>
              {item.failedToLoad ? (
                <CircleAlert
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-destructive"
                />
              ) : item.ready ? (
                <CheckCircle2
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-primary"
                />
              ) : (
                <MinusCircle
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                />
              )}
              <span>{item.label}</span>
              <span className="ml-auto text-muted-foreground">
                {item.failedToLoad
                  ? isEn
                    ? "Could not verify"
                    : "Gagal diverifikasi"
                  : item.ready
                    ? isEn
                      ? "Ready"
                      : "Siap"
                    : isEn
                      ? "Required"
                      : "Wajib"}
              </span>
            </li>
          ))}
          <li className="flex items-center gap-3 text-sm">
            <MinusCircle
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-muted-foreground"
            />
            <span>
              {isEn
                ? "At least one wedding event"
                : "Minimal satu acara pernikahan"}
            </span>
            <span className="ml-auto text-muted-foreground">
              {isEn ? "Optional" : "Opsional"}
            </span>
          </li>
        </ul>

        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {invitation.status === "published"
              ? isEn
                ? "This invitation is currently public."
                : "Undangan ini sedang aktif untuk publik."
              : invitation.status === "archived"
                ? isEn
                  ? "This invitation is archived."
                  : "Undangan ini diarsipkan."
                : canPublish
                  ? isEn
                    ? "All required checks are complete."
                    : "Semua syarat wajib sudah terpenuhi."
                  : isEn
                    ? "Complete the required checks to publish."
                    : "Lengkapi syarat wajib untuk menerbitkan."}
          </p>
          <PublicationControls
            canPublish={canPublish}
            publishAction={publishAction}
            status={invitation.status}
            unpublishAction={unpublishAction}
          />
        </div>
      </section>
    </section>
  );
}

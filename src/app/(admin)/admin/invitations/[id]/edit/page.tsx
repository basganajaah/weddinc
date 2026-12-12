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

type EditInvitationPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string | string[] }>;
};

export default async function EditInvitationPage({
  params,
  searchParams,
}: EditInvitationPageProps) {
  const [{ id }, { supabase }, query] = await Promise.all([
    params,
    requireAdmin(),
    searchParams,
  ]);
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
  const noticeMessages: Record<string, string> = {
    "couple-saved": "Couple details saved.",
    "settings-saved": "Invitation settings saved.",
    published: "Invitation published.",
    unpublished: "Invitation unpublished.",
    "not-ready": "Complete the required invitation details before publishing.",
    archived: "Archived invitations cannot be published or unpublished.",
    "status-changed": "The invitation status changed. Review it and try again.",
    "publication-error":
      "Unable to update publication status. Please try again.",
    updated: "Invitation updated.",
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
    { label: "Invitation title and URL", ready: invitationReady },
    { label: "Complete couple details", ready: readiness.coupleComplete },
    {
      label: "Active invitation theme",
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
          Back to invitations
        </Link>

        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Invitation management
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <h1
                className="text-3xl font-semibold tracking-tight"
                id="edit-invitation-title"
              >
                Edit invitation
              </h1>
              <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium capitalize text-muted-foreground">
                {invitation.status}
              </span>
            </div>
            <p className="max-w-2xl text-muted-foreground">
              Manage the saved wedding details, preview the invitation, and
              control public access.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
              href={`/admin/invitations/${invitation.id}/preview`}
            >
              <Eye aria-hidden="true" className="h-4 w-4" />
              Preview invitation
            </Link>
            <Link
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
              href={`/admin/invitations/${invitation.id}/media`}
            >
              <ImageIcon aria-hidden="true" className="h-4 w-4" />
              Manage photos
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
            Couple details
          </h2>
          <p className="text-sm text-muted-foreground">
            Add the couple information shown on the invitation. Both names are
            required to publish.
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
            Invitation settings
          </h2>
          <p className="text-sm text-muted-foreground">
            Choose which existing invitation sections are enabled.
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
              Wedding events
            </h2>
            <p className="text-sm text-muted-foreground">
              {content.events.length === 0
                ? "No events have been added. Events are optional for publication in the current schema."
                : `${content.events.length} ${content.events.length === 1 ? "event is" : "events are"} saved for this invitation.`}
            </p>
          </div>
          <Link
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
            href={`/admin/invitations/${invitation.id}/events`}
          >
            <CalendarDays aria-hidden="true" className="h-4 w-4" />
            Manage events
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
                {content.events.length - 3} more events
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
            Publish readiness
          </h2>
          <p className="text-sm text-muted-foreground">
            Confirm the required invitation details before making this page
            public.
          </p>
        </header>

        {themeResult.status === "error" && (
          <p
            className="rounded-control border border-destructive/30 bg-surface-muted px-4 py-3 text-sm text-destructive"
            role="alert"
          >
            Theme availability could not be verified. Try again before
            publishing.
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
                  ? "Could not verify"
                  : item.ready
                    ? "Ready"
                    : "Required"}
              </span>
            </li>
          ))}
          <li className="flex items-center gap-3 text-sm">
            <MinusCircle
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-muted-foreground"
            />
            <span>At least one wedding event</span>
            <span className="ml-auto text-muted-foreground">Optional</span>
          </li>
        </ul>

        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {invitation.status === "published"
              ? "This invitation is currently public."
              : invitation.status === "archived"
                ? "This invitation is archived."
                : canPublish
                  ? "All required checks are complete."
                  : "Complete the required checks to publish."}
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

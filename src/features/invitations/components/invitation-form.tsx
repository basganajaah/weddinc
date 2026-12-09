"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Save } from "lucide-react";
import { AdminFormField } from "@/components/admin/admin-form-field";
import { ThemeSelection } from "@/features/themes/components/theme-selection";
import type { ThemeRecord } from "@/features/themes/types";
import type {
  InvitationActionState,
  InvitationFormAction,
} from "../types";

const initialState: InvitationActionState = {
  status: "idle",
  message: null,
};

type InvitationFormProps = {
  action: InvitationFormAction;
  initialValues?: { title: string; slug: string; theme_id: string | null };
  mode: "create" | "edit";
  themeLoadError: boolean;
  themes: ThemeRecord[];
};

export function InvitationForm({
  action,
  initialValues,
  mode,
  themeLoadError,
  themes,
}: InvitationFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [slug, setSlug] = useState(initialValues?.slug ?? "");
  const [themeId, setThemeId] = useState(initialValues?.theme_id ?? "");
  const [dismissedFields, setDismissedFields] = useState({
    title: false,
    slug: false,
    theme_id: false,
  });
  const [serverErrorDismissed, setServerErrorDismissed] = useState(false);
  const titleError = dismissedFields.title ? undefined : state.fieldErrors?.title;
  const slugError = dismissedFields.slug ? undefined : state.fieldErrors?.slug;
  const themeError = dismissedFields.theme_id
    ? undefined
    : state.fieldErrors?.theme_id;
  const showServerError =
    state.status === "error" &&
    state.message &&
    !isPending &&
    !serverErrorDismissed;

  function handleSubmit() {
    setDismissedFields({ title: false, slug: false, theme_id: false });
    setServerErrorDismissed(false);
  }

  function updateTitle(value: string) {
    setTitle(value);
    setDismissedFields((current) => ({ ...current, title: true }));
    setServerErrorDismissed(true);
  }

  function updateSlug(value: string) {
    setSlug(value);
    setDismissedFields((current) => ({ ...current, slug: true }));
    setServerErrorDismissed(true);
  }

  function updateThemeId(value: string) {
    setThemeId(value);
    setDismissedFields((current) => ({ ...current, theme_id: true }));
    setServerErrorDismissed(true);
  }

  return (
    <form
      action={formAction}
      className="mx-auto w-full max-w-3xl space-y-6 rounded-card border border-border bg-surface p-6 shadow-panel sm:p-8"
      noValidate
      onSubmit={handleSubmit}
    >
      {showServerError && (
        <p
          aria-live="assertive"
          className="rounded-control border border-destructive/30 bg-surface-muted px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          {state.message}
        </p>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <AdminFormField
          error={titleError}
          id="title"
          label="Invitation title"
          required
        >
          <input
            aria-describedby={titleError ? "title-error" : undefined}
            aria-invalid={Boolean(titleError)}
            autoComplete="off"
            className="admin-control"
            disabled={isPending}
            id="title"
            name="title"
            onChange={(event) => updateTitle(event.currentTarget.value)}
            placeholder="The wedding of Alex and Jordan"
            required
            value={title}
          />
        </AdminFormField>

        <AdminFormField
          description="Use lowercase letters, numbers, and single hyphens."
          error={slugError}
          id="slug"
          label="Invitation URL slug"
          required
        >
          <div
            className={`flex min-h-11 overflow-hidden rounded-control border bg-surface focus-within:ring-2 focus-within:ring-focus ${
              slugError ? "border-destructive" : "border-border"
            }`}
          >
            <span
              aria-hidden="true"
              className="flex shrink-0 items-center border-r border-border bg-surface-muted px-3 text-sm text-muted-foreground"
            >
              /invitation/
            </span>
            <input
              aria-describedby={slugError ? "slug-error" : "slug-description"}
              aria-invalid={Boolean(slugError)}
              autoCapitalize="none"
              autoComplete="off"
              className="admin-control admin-control--prefix min-w-0 flex-1"
              disabled={isPending}
              id="slug"
              name="slug"
              onChange={(event) => updateSlug(event.currentTarget.value)}
              placeholder="summer-wedding"
              required
              spellCheck={false}
              value={slug}
            />
          </div>
        </AdminFormField>
      </div>

      <ThemeSelection
        disabled={isPending}
        error={themeError}
        onChange={updateThemeId}
        selectedThemeId={themeId}
        themeLoadError={themeLoadError}
        themes={themes}
      />

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
          href="/admin"
        >
          Cancel
        </Link>
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          <Save aria-hidden="true" className="h-4 w-4" />
          {isPending
            ? mode === "create"
              ? "Creating..."
              : "Saving..."
            : mode === "create"
              ? "Create draft"
              : "Save changes"}
        </button>
      </div>
    </form>
  );
}

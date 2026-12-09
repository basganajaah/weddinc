"use client";

import { useActionState, useState } from "react";
import { Save } from "lucide-react";
import { AdminFormField } from "@/components/admin/admin-form-field";
import type { CoupleRecord } from "../types";
import type { CoupleActionState, CoupleFormAction, CoupleFormField } from "../types";

const initialState: CoupleActionState = {
  status: "idle",
  message: null,
};

type CoupleFormProps = {
  action: CoupleFormAction;
  initialValues: CoupleRecord | null;
};

export function CoupleForm({ action, initialValues }: CoupleFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [values, setValues] = useState({
    groom_name: initialValues?.groom_name ?? "",
    bride_name: initialValues?.bride_name ?? "",
    groom_description: initialValues?.groom_description ?? "",
    bride_description: initialValues?.bride_description ?? "",
    groom_social_url: initialValues?.groom_social_url ?? "",
    bride_social_url: initialValues?.bride_social_url ?? "",
  });
  const [dismissedFields, setDismissedFields] = useState<
    Partial<Record<CoupleFormField, boolean>>
  >({});
  const [serverErrorDismissed, setServerErrorDismissed] = useState(false);
  const showServerError =
    state.status === "error" &&
    state.message &&
    !isPending &&
    !serverErrorDismissed;

  function updateField(field: CoupleFormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setDismissedFields((current) => ({ ...current, [field]: true }));
    setServerErrorDismissed(true);
  }

  function fieldError(field: CoupleFormField) {
    return dismissedFields[field] ? undefined : state.fieldErrors?.[field];
  }

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-card border border-border bg-surface p-6 shadow-panel sm:p-8"
      noValidate
      onSubmit={() => {
        setDismissedFields({});
        setServerErrorDismissed(false);
      }}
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
          error={fieldError("groom_name")}
          id="groom-name"
          label="Groom name"
          required
        >
          <input
            aria-describedby={
              fieldError("groom_name") ? "groom-name-error" : undefined
            }
            aria-invalid={Boolean(fieldError("groom_name"))}
            autoComplete="name"
            className="admin-control"
            disabled={isPending}
            id="groom-name"
            name="groom_name"
            onChange={(event) =>
              updateField("groom_name", event.currentTarget.value)
            }
            required
            value={values.groom_name}
          />
        </AdminFormField>
        <AdminFormField
          error={fieldError("bride_name")}
          id="bride-name"
          label="Bride name"
          required
        >
          <input
            aria-describedby={
              fieldError("bride_name") ? "bride-name-error" : undefined
            }
            aria-invalid={Boolean(fieldError("bride_name"))}
            autoComplete="name"
            className="admin-control"
            disabled={isPending}
            id="bride-name"
            name="bride_name"
            onChange={(event) =>
              updateField("bride_name", event.currentTarget.value)
            }
            required
            value={values.bride_name}
          />
        </AdminFormField>
        <AdminFormField
          error={fieldError("groom_description")}
          id="groom-description"
          label="Groom description"
        >
          <textarea
            aria-describedby={
              fieldError("groom_description")
                ? "groom-description-error"
                : undefined
            }
            aria-invalid={Boolean(fieldError("groom_description"))}
            className="admin-control admin-control--multiline"
            disabled={isPending}
            id="groom-description"
            name="groom_description"
            onChange={(event) =>
              updateField("groom_description", event.currentTarget.value)
            }
            value={values.groom_description}
          />
        </AdminFormField>
        <AdminFormField
          error={fieldError("bride_description")}
          id="bride-description"
          label="Bride description"
        >
          <textarea
            aria-describedby={
              fieldError("bride_description")
                ? "bride-description-error"
                : undefined
            }
            aria-invalid={Boolean(fieldError("bride_description"))}
            className="admin-control admin-control--multiline"
            disabled={isPending}
            id="bride-description"
            name="bride_description"
            onChange={(event) =>
              updateField("bride_description", event.currentTarget.value)
            }
            value={values.bride_description}
          />
        </AdminFormField>
        <AdminFormField
          description="Optional profile or social link using HTTP or HTTPS."
          error={fieldError("groom_social_url")}
          id="groom-social-url"
          label="Groom social URL"
        >
          <input
            aria-describedby={
              fieldError("groom_social_url")
                ? "groom-social-url-error"
                : "groom-social-url-description"
            }
            aria-invalid={Boolean(fieldError("groom_social_url"))}
            autoComplete="url"
            className="admin-control"
            disabled={isPending}
            id="groom-social-url"
            name="groom_social_url"
            onChange={(event) =>
              updateField("groom_social_url", event.currentTarget.value)
            }
            type="url"
            value={values.groom_social_url}
          />
        </AdminFormField>
        <AdminFormField
          description="Optional profile or social link using HTTP or HTTPS."
          error={fieldError("bride_social_url")}
          id="bride-social-url"
          label="Bride social URL"
        >
          <input
            aria-describedby={
              fieldError("bride_social_url")
                ? "bride-social-url-error"
                : "bride-social-url-description"
            }
            aria-invalid={Boolean(fieldError("bride_social_url"))}
            autoComplete="url"
            className="admin-control"
            disabled={isPending}
            id="bride-social-url"
            name="bride_social_url"
            onChange={(event) =>
              updateField("bride_social_url", event.currentTarget.value)
            }
            type="url"
            value={values.bride_social_url}
          />
        </AdminFormField>
      </div>

      <div className="flex justify-end border-t border-border pt-5">
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          <Save aria-hidden="true" className="h-4 w-4" />
          {isPending ? "Saving..." : "Save couple details"}
        </button>
      </div>
    </form>
  );
}

"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Save } from "lucide-react";
import { AdminFormField } from "@/components/admin/admin-form-field";
import type { GuestActionState, GuestFormAction, GuestFormField } from "../types";

const initialState: GuestActionState = {
  status: "idle",
  message: null,
};

type GuestFormProps = {
  action: GuestFormAction;
  invitationId: string;
  initialValues?: {
    name: string;
    category: string | null;
    phoneNumber: string | null;
  };
  mode: "create" | "edit";
};

export function GuestForm({
  action,
  invitationId,
  initialValues,
  mode,
}: GuestFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [name, setName] = useState(initialValues?.name ?? "");
  const [category, setCategory] = useState(initialValues?.category ?? "");
  const [phoneNumber, setPhoneNumber] = useState(
    initialValues?.phoneNumber ?? "",
  );
  const [dismissedFields, setDismissedFields] = useState<
    Partial<Record<GuestFormField, boolean>>
  >({});
  const [serverErrorDismissed, setServerErrorDismissed] = useState(false);
  const showServerError =
    state.status === "error" &&
    state.message &&
    !isPending &&
    !serverErrorDismissed;
  const nameError = dismissedFields.name ? undefined : state.fieldErrors?.name;
  const categoryError = dismissedFields.category
    ? undefined
    : state.fieldErrors?.category;
  const phoneNumberError = dismissedFields.phoneNumber
    ? undefined
    : state.fieldErrors?.phoneNumber;

  function clearFieldError(field: GuestFormField) {
    setDismissedFields((current) => ({ ...current, [field]: true }));
    setServerErrorDismissed(true);
  }

  return (
    <form
      action={formAction}
      className="mx-auto w-full max-w-3xl space-y-6 rounded-card border border-border bg-surface p-6 shadow-panel sm:p-8"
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

      <p className="text-sm text-muted-foreground">
        Add a guest to this invitation. Guest details can be updated later.
      </p>

      <div className="grid gap-5 md:grid-cols-2">
        <AdminFormField
          error={nameError}
          id="guest-name"
          label="Guest name"
          required
        >
          <input
            aria-describedby={nameError ? "guest-name-error" : undefined}
            aria-invalid={Boolean(nameError)}
            autoComplete="name"
            className="admin-control"
            disabled={isPending}
            id="guest-name"
            name="name"
            onChange={(event) => {
              setName(event.currentTarget.value);
              clearFieldError("name");
            }}
            placeholder="Guest name"
            required
            value={name}
          />
        </AdminFormField>

        <AdminFormField
          description="Use an Indonesian mobile number. It will be normalized to 62 format."
          error={phoneNumberError}
          id="guest-phone-number"
          label="WhatsApp phone number"
        >
          <input
            aria-describedby={
              phoneNumberError
                ? "guest-phone-number-error"
                : "guest-phone-number-description"
            }
            aria-invalid={Boolean(phoneNumberError)}
            autoComplete="tel"
            className="admin-control"
            disabled={isPending}
            id="guest-phone-number"
            inputMode="tel"
            name="phoneNumber"
            onChange={(event) => {
              setPhoneNumber(event.currentTarget.value);
              clearFieldError("phoneNumber");
            }}
            placeholder="0812 3456 7890"
            type="tel"
            value={phoneNumber}
          />
        </AdminFormField>

        <AdminFormField
          description="Optional free-text label, such as a family or group."
          error={categoryError}
          id="guest-category"
          label="Category"
        >
          <input
            aria-describedby={
              categoryError
                ? "guest-category-error"
                : "guest-category-description"
            }
            aria-invalid={Boolean(categoryError)}
            autoComplete="off"
            className="admin-control"
            disabled={isPending}
            id="guest-category"
            name="category"
            onChange={(event) => {
              setCategory(event.currentTarget.value);
              clearFieldError("category");
            }}
            placeholder="Family, friends, or another group"
            value={category}
          />
        </AdminFormField>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
          href={`/admin/invitations/${invitationId}/guests`}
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
              ? "Create guest"
              : "Save changes"}
        </button>
      </div>
    </form>
  );
}

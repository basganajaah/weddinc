"use client";

import { useActionState, useState } from "react";
import {
  AdminSelect,
  type AdminSelectOption,
} from "@/components/admin/admin-select";
import type { InvitationLanguage } from "@/features/invitations/schemas/settings-schema";
import { getInvitationTranslations } from "@/features/public-invitations/i18n/invitation-translations";
import {
  RSVP_STATUSES,
  type PublicRsvpActionState,
  type PublicRsvpFormAction,
  type RsvpStatus,
} from "../types";

const initialState: PublicRsvpActionState = {
  status: "idle",
  message: null,
};

type PublicRsvpFormProps = {
  action: PublicRsvpFormAction;
  guestName: string;
  language?: InvitationLanguage;
  initialResponse: {
    attendance_status: RsvpStatus;
    guest_count: number;
  } | null;
};

export function PublicRsvpForm({
  action,
  guestName,
  language = "en",
  initialResponse,
}: PublicRsvpFormProps) {
  const t = getInvitationTranslations(language);
  const attendanceOptions: readonly AdminSelectOption[] = [
    { value: "", label: t.rsvp.chooseResponse },
    { value: "attending", label: t.rsvp.attending },
    { value: "not_attending", label: t.rsvp.notAttending },
    { value: "uncertain", label: t.rsvp.uncertain },
  ];
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [attendanceStatus, setAttendanceStatus] = useState<RsvpStatus | "">(
    initialResponse?.attendance_status ?? "",
  );
  const [guestCount, setGuestCount] = useState(
    initialResponse ? String(initialResponse.guest_count) : "1",
  );
  const [editedFields, setEditedFields] = useState<
    Partial<Record<"attendanceStatus" | "guestCount", boolean>>
  >({});
  const [hasEdited, setHasEdited] = useState(false);

  function updateStatus(value: string) {
    const nextStatus =
      value === ""
        ? ""
        : RSVP_STATUSES.find((status) => status === value) ?? "";

    if (value !== "" && nextStatus === "") {
      return;
    }

    setAttendanceStatus(nextStatus);
    setHasEdited(true);
    setEditedFields((current) => ({ ...current, attendanceStatus: true }));

    if (value === "attending" && Number(guestCount) < 1) {
      setGuestCount("1");
    }

    if (value === "not_attending") {
      setGuestCount("0");
    }
  }

  function updateGuestCount(value: string) {
    setGuestCount(value);
    setHasEdited(true);
    setEditedFields((current) => ({ ...current, guestCount: true }));
  }

  const attendanceError = editedFields.attendanceStatus
    ? undefined
    : state.fieldErrors?.attendanceStatus;
  const guestCountError = editedFields.guestCount
    ? undefined
    : state.fieldErrors?.guestCount;

  const parsedGuestCount = Number.parseInt(guestCount, 10);
  const displayedAttendingCount =
    attendanceStatus === "attending"
      ? Number.isFinite(parsedGuestCount) && parsedGuestCount >= 0
        ? parsedGuestCount
        : 0
      : attendanceStatus === "uncertain"
        ? Number.isFinite(parsedGuestCount) && parsedGuestCount >= 0
          ? parsedGuestCount
          : 0
        : 0;

  return (
    <form
      action={formAction}
      className="invitation-form-panel"
      onSubmit={() => {
        setHasEdited(false);
        setEditedFields({});
      }}
    >
      <div className="invitation-rsvp-header">
        <p className="invitation-form-intro">
          {t.rsvp.forGuestPrefix} <strong>{guestName}</strong>
        </p>
        <p aria-live="polite" className="invitation-rsvp-count">
          <span>{t.rsvp.attendingGuestsLabel}:</span>{" "}
          <strong>{displayedAttendingCount}</strong>
        </p>
      </div>

      {state.message && !hasEdited && (
        <p
          aria-live="polite"
          className={`invitation-form-feedback ${
            state.status === "error" ? "is-error" : "is-success"
          }`}
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      )}

      <div className="invitation-form-field">
        <label htmlFor="rsvp-attendance-status">{t.rsvp.responseLabel}</label>
        <AdminSelect
          ariaDescribedBy={
            attendanceError ? "rsvp-attendance-error" : undefined
          }
          ariaInvalid={Boolean(attendanceError)}
          disabled={isPending}
          id="rsvp-attendance-status"
          label={t.rsvp.responseLabel}
          name="attendanceStatus"
          onValueChange={updateStatus}
          options={attendanceOptions}
          required
          value={attendanceStatus}
          variant="invitation"
        />
        {attendanceError && (
          <span className="invitation-form-error" id="rsvp-attendance-error">
            {attendanceError}
          </span>
        )}
      </div>

      {attendanceStatus === "attending" || attendanceStatus === "uncertain" ? (
        <div className="invitation-form-field">
          <label htmlFor="rsvp-guest-count">
            {attendanceStatus === "attending"
              ? t.rsvp.attendeeCountAttending
              : t.rsvp.attendeeCountUncertain}
          </label>
          <input
            aria-describedby={guestCountError ? "rsvp-guest-count-error" : undefined}
            aria-invalid={Boolean(guestCountError)}
            className="invitation-form-control"
            disabled={isPending}
            id="rsvp-guest-count"
            inputMode="numeric"
            min={attendanceStatus === "attending" ? 1 : 0}
            name="guestCount"
            onChange={(event) => updateGuestCount(event.currentTarget.value)}
            required
            step={1}
            type="number"
            value={guestCount}
          />
          {guestCountError && (
            <span className="invitation-form-error" id="rsvp-guest-count-error">
              {guestCountError}
            </span>
          )}
        </div>
      ) : attendanceStatus === "not_attending" ? (
        <input name="guestCount" type="hidden" value="0" />
      ) : null}

      <button
        className="invitation-form-submit"
        disabled={isPending || attendanceStatus === ""}
        type="submit"
      >
        {isPending ? t.rsvp.submitting : t.rsvp.submit}
      </button>
    </form>
  );
}

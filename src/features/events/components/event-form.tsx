"use client";

import { useActionState, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { Save } from "lucide-react";
import { AdminFormField } from "@/components/admin/admin-form-field";
import { AdminSelect, type AdminSelectOption } from "@/components/admin/admin-select";
import { LocalDateTimePicker } from "@/components/admin/local-date-time-picker";
import {
  EVENT_TYPES,
  type EventActionState,
  type EventFormAction,
  type EventFormField,
  type EventType,
} from "../types";

const initialState: EventActionState = {
  status: "idle",
  message: null,
};

const subscribeToMount = (onStoreChange: () => void) => {
  const timeout = window.setTimeout(onStoreChange, 0);
  return () => window.clearTimeout(timeout);
};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const eventTypeLabels: Record<EventType, string> = {
  ceremony: "Ceremony",
  reception: "Reception",
  other: "Other",
};

const eventTypeOptions: readonly AdminSelectOption[] = EVENT_TYPES.map(
  (eventType) => ({
    value: eventType,
    label: eventTypeLabels[eventType],
  }),
);

type EventFormValues = {
  title: string;
  event_type: EventType;
  start_at: string;
  end_at: string | null;
  venue_name: string;
  address: string;
  maps_url: string | null;
};

type EventFormProps = {
  action: EventFormAction;
  invitationId: string;
  invitationTitle: string;
  initialValues?: EventFormValues;
  mode: "create" | "edit";
};

type LocalDateTimeParts = {
  date: string;
  time: string;
};

export function EventForm({
  action,
  invitationId,
  invitationTitle,
  initialValues,
  mode,
}: EventFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientSnapshot,
    getServerSnapshot,
  );
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [eventType, setEventType] = useState<EventType>(
    initialValues?.event_type ?? "ceremony",
  );
  const [venueName, setVenueName] = useState(initialValues?.venue_name ?? "");
  const [address, setAddress] = useState(initialValues?.address ?? "");
  const [mapsUrl, setMapsUrl] = useState(initialValues?.maps_url ?? "");
  const [startDateOverride, setStartDateOverride] = useState<string>();
  const [startTimeOverride, setStartTimeOverride] = useState<string>();
  const [endDateOverride, setEndDateOverride] = useState<string>();
  const [endTimeOverride, setEndTimeOverride] = useState<string>();
  const [dismissedFields, setDismissedFields] = useState<
    Partial<Record<EventFormField, boolean>>
  >({});
  const [localDateErrors, setLocalDateErrors] = useState<
    Partial<Record<"start_at" | "end_at", string>>
  >({});
  const [serverErrorDismissed, setServerErrorDismissed] = useState(false);
  const isReady = !initialValues || mounted;
  const startInitialParts =
    mounted && initialValues
      ? toLocalDateTimeParts(initialValues.start_at)
      : emptyDateTimeParts;
  const endInitialParts =
    mounted && initialValues?.end_at
      ? toLocalDateTimeParts(initialValues.end_at)
      : emptyDateTimeParts;
  const startDate = startDateOverride ?? startInitialParts.date;
  const startTime = startTimeOverride ?? startInitialParts.time;
  const endDate = endDateOverride ?? endInitialParts.date;
  const endTime = endTimeOverride ?? endInitialParts.time;
  const startAt =
    startDateOverride === undefined && startTimeOverride === undefined
      ? mounted && initialValues
        ? normalizeTimestamp(initialValues.start_at)
        : ""
      : toIsoDateTime(startDate, startTime);
  const endAt =
    endDateOverride === undefined && endTimeOverride === undefined
      ? mounted && initialValues?.end_at
        ? normalizeTimestamp(initialValues.end_at)
        : ""
      : toIsoDateTime(endDate, endTime);
  const showServerError =
    state.status === "error" &&
    state.message &&
    !isPending &&
    !serverErrorDismissed;

  function clearFieldError(field: EventFormField) {
    setDismissedFields((current) => ({ ...current, [field]: true }));
    setServerErrorDismissed(true);

    if (field === "start_at" || field === "end_at") {
      setLocalDateErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const errors: Partial<Record<"start_at" | "end_at", string>> = {};

    if (!startDate || !startTime) {
      errors.start_at = "Select both a start date and time.";
    }

    if (Boolean(endDate) !== Boolean(endTime)) {
      errors.end_at = "Select both an end date and time, or leave both empty.";
    }

    setLocalDateErrors(errors);
    setDismissedFields({});
    setServerErrorDismissed(false);

    if (Object.keys(errors).length > 0) {
      event.preventDefault();
    }
  }

  const titleError = dismissedFields.title ? undefined : state.fieldErrors?.title;
  const eventTypeError = dismissedFields.event_type
    ? undefined
    : state.fieldErrors?.event_type;
  const startError =
    localDateErrors.start_at ??
    (dismissedFields.start_at ? undefined : state.fieldErrors?.start_at);
  const endError =
    localDateErrors.end_at ??
    (dismissedFields.end_at ? undefined : state.fieldErrors?.end_at);
  const venueError = dismissedFields.venue_name
    ? undefined
    : state.fieldErrors?.venue_name;
  const addressError = dismissedFields.address
    ? undefined
    : state.fieldErrors?.address;
  const mapError = dismissedFields.maps_url
    ? undefined
    : state.fieldErrors?.maps_url;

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

      <p className="rounded-control border border-border bg-surface-muted px-4 py-3 text-sm text-muted-foreground">
        Event dates and times use your device&apos;s local time zone.
      </p>
      <p className="text-sm text-muted-foreground">
        For <span className="font-medium text-foreground">{invitationTitle}</span>
      </p>

      <div className="grid gap-5 md:grid-cols-2">
        <AdminFormField
          error={titleError}
          id="event-title"
          label="Event title"
          required
        >
          <input
            aria-describedby={titleError ? "event-title-error" : undefined}
            aria-invalid={Boolean(titleError)}
            autoComplete="off"
            className="admin-control"
            disabled={isPending}
            id="event-title"
            name="title"
            onChange={(event) => {
              setTitle(event.currentTarget.value);
              clearFieldError("title");
            }}
            placeholder="Wedding ceremony"
            required
            value={title}
          />
        </AdminFormField>

        <AdminFormField
          error={eventTypeError}
          id="event-type"
          label="Event type"
          required
        >
          <AdminSelect
            disabled={isPending}
            error={eventTypeError}
            id="event-type"
            label="Event type"
            onValueChange={(value) => {
              if (isEventType(value)) {
                setEventType(value);
                clearFieldError("event_type");
              }
            }}
            options={eventTypeOptions}
            value={eventType}
          />
          <input name="event_type" type="hidden" value={eventType} />
        </AdminFormField>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <LocalDateTimePicker
          date={startDate}
          disabled={!isReady || isPending}
          error={startError}
          id="event-start"
          label="Start Date and Time"
          onDateChange={(value) => {
            setStartDateOverride(value);
            clearFieldError("start_at");
          }}
          onTimeChange={(value) => {
            setStartTimeOverride(value);
            clearFieldError("start_at");
          }}
          time={startTime}
        />
        <LocalDateTimePicker
          date={endDate}
          disabled={!isReady || isPending}
          error={endError}
          id="event-end"
          label="End Date and Time"
          onDateChange={(value) => {
            setEndDateOverride(value);
            clearFieldError("end_at");
          }}
          onTimeChange={(value) => {
            setEndTimeOverride(value);
            clearFieldError("end_at");
          }}
          optional
          time={endTime}
        />
      </div>
      <input name="start_at" type="hidden" value={startAt} />
      <input name="end_at" type="hidden" value={endAt} />
      {!isReady && (
        <p aria-live="polite" className="text-sm text-muted-foreground">
          Preparing local date and time fields...
        </p>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <AdminFormField
          error={venueError}
          id="event-venue"
          label="Venue name"
          required
        >
          <input
            aria-describedby={venueError ? "event-venue-error" : undefined}
            aria-invalid={Boolean(venueError)}
            autoComplete="organization"
            className="admin-control"
            disabled={isPending}
            id="event-venue"
            name="venue_name"
            onChange={(event) => {
              setVenueName(event.currentTarget.value);
              clearFieldError("venue_name");
            }}
            placeholder="Venue name"
            required
            value={venueName}
          />
        </AdminFormField>

        <AdminFormField
          description="Enter a full HTTP or HTTPS link."
          error={mapError}
          id="event-maps-url"
          label="Map URL"
        >
          <input
            aria-describedby={
              mapError ? "event-maps-url-error" : "event-maps-url-description"
            }
            aria-invalid={Boolean(mapError)}
            autoComplete="url"
            className="admin-control"
            disabled={isPending}
            id="event-maps-url"
            name="maps_url"
            onChange={(event) => {
              setMapsUrl(event.currentTarget.value);
              clearFieldError("maps_url");
            }}
            placeholder="https://maps.example.com/..."
            type="url"
            value={mapsUrl}
          />
        </AdminFormField>
      </div>

      <AdminFormField
        error={addressError}
        id="event-address"
        label="Address"
        required
      >
        <textarea
          aria-describedby={addressError ? "event-address-error" : undefined}
          aria-invalid={Boolean(addressError)}
          className="admin-control admin-control--multiline"
          disabled={isPending}
          id="event-address"
          name="address"
          onChange={(event) => {
            setAddress(event.currentTarget.value);
            clearFieldError("address");
          }}
          placeholder="Street address and city"
          required
          value={address}
        />
      </AdminFormField>

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
          href={`/admin/invitations/${invitationId}/events`}
        >
          Cancel
        </Link>
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isPending || !isReady}
          type="submit"
        >
          <Save aria-hidden="true" className="h-4 w-4" />
          {isPending
            ? mode === "create"
              ? "Creating..."
              : "Saving..."
            : mode === "create"
              ? "Create event"
              : "Save changes"}
        </button>
      </div>
    </form>
  );
}

function isEventType(value: string): value is EventType {
  return EVENT_TYPES.some((eventType) => eventType === value);
}

const emptyDateTimeParts: LocalDateTimeParts = {
  date: "",
  time: "",
};

function toLocalDateTimeParts(value: string): LocalDateTimeParts {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return emptyDateTimeParts;
  }

  const pad = (part: number) => String(part).padStart(2, "0");

  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

function normalizeTimestamp(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

function toIsoDateTime(dateValue: string, timeValue: string) {
  if (!dateValue || !timeValue) {
    return "";
  }

  const date = new Date(`${dateValue}T${timeValue}`);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

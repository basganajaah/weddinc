"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CalendarDays, Clock3, ExternalLink, MapPin, Pencil } from "lucide-react";
import type { EventType, InvitationEvent } from "../types";

type EventListProps = {
  events: InvitationEvent[];
  invitationId: string;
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

export function EventList({ events, invitationId }: EventListProps) {
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientSnapshot,
    getServerSnapshot,
  );

  if (events.length === 0) {
    return (
      <div className="rounded-card border border-border bg-surface p-8 text-center shadow-panel">
        <h2 className="text-lg font-semibold text-foreground">No events yet</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Add the ceremony, reception, or another event for this invitation.
        </p>
        <Link
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          href={`/admin/invitations/${invitationId}/events/new`}
        >
          Create the first event
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {events.map((event) => {
        const mapsUrl = getSafeMapUrl(event.maps_url);

        return (
          <li
            className="rounded-card border border-border bg-surface p-5 shadow-panel sm:p-6"
            key={event.id}
          >
            <article className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {eventTypeLabels[event.event_type]}
                  </p>
                  <h2 className="wrap-break-word text-lg font-semibold text-foreground">
                    {event.title}
                  </h2>
                </div>

                <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                  <p className="flex items-start gap-2">
                    <CalendarDays
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0"
                    />
                    <span>
                      <span className="font-medium text-foreground">Starts: </span>
                      <time dateTime={event.start_at}>
                        {mounted
                          ? formatLocalDateTime(event.start_at)
                          : "Loading local time..."}
                      </time>
                    </span>
                  </p>
                  {event.end_at && (
                    <p className="flex items-start gap-2">
                      <Clock3
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0"
                      />
                      <span>
                        <span className="font-medium text-foreground">Ends: </span>
                        <time dateTime={event.end_at}>
                          {mounted
                            ? formatLocalDateTime(event.end_at)
                            : "Loading local time..."}
                        </time>
                      </span>
                    </p>
                  )}
                  <p className="flex items-start gap-2">
                    <MapPin
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0"
                    />
                    <span>
                      <span className="font-medium text-foreground">
                        {event.venue_name}
                      </span>
                      <br />
                      {event.address}
                    </span>
                  </p>
                  {mapsUrl && (
                    <a
                      className="inline-flex min-h-9 items-center gap-2 rounded-control text-sm font-medium text-foreground transition-colors hover:text-primary"
                      href={mapsUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <ExternalLink aria-hidden="true" className="h-4 w-4" />
                      Open map
                    </a>
                  )}
                </div>
              </div>

              <Link
                className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
                href={`/admin/invitations/${invitationId}/events/${event.id}/edit`}
              >
                <Pencil aria-hidden="true" className="h-4 w-4" />
                Edit
              </Link>
            </article>
          </li>
        );
      })}
    </ul>
  );
}

function getSafeMapUrl(value: string | null) {
  if (!value || !/^https?:\/\//i.test(value) || !URL.canParse(value)) {
    return null;
  }

  return value;
}

function formatLocalDateTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

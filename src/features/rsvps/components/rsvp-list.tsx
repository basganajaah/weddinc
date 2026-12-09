"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import {
  AdminSelect,
  type AdminSelectOption,
} from "@/components/admin/admin-select";
import {
  RSVP_STATUSES,
  type InvitationRsvp,
  type RsvpStatus,
} from "../types";

type RsvpFilter = RsvpStatus | "all";

type RsvpListProps = {
  responses: InvitationRsvp[];
};

const statusLabels: Record<RsvpStatus, string> = {
  attending: "Attending",
  not_attending: "Not attending",
  uncertain: "Uncertain",
};

const statusOptions: readonly AdminSelectOption[] = [
  { value: "all", label: "All statuses" },
  ...RSVP_STATUSES.map((status) => ({
    value: status,
    label: statusLabels[status],
  })),
];

function isRsvpFilter(value: string): value is RsvpFilter {
  return value === "all" || RSVP_STATUSES.some((status) => status === value);
}

export function RsvpList({ responses }: RsvpListProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<RsvpFilter>("all");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredResponses = responses.filter((response) => {
    const matchesGuest =
      normalizedQuery.length === 0 ||
      response.guest_name.toLowerCase().includes(normalizedQuery);
    const matchesStatus =
      statusFilter === "all" ||
      response.attendance_status === statusFilter;

    return matchesGuest && matchesStatus;
  });
  const counts = getRsvpCounts(responses);

  return (
    <div className="space-y-5">
      <section aria-label="RSVP response summary">
        <h2 className="sr-only">Response summary</h2>
        <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <RsvpCount label="Total responses" value={counts.total} />
          <RsvpCount label="Attending" value={counts.attending} />
          <RsvpCount label="Not attending" value={counts.not_attending} />
          <RsvpCount label="Uncertain" value={counts.uncertain} />
        </dl>
      </section>

      {responses.length === 0 ? (
        <div className="rounded-card border border-border bg-surface p-8 text-center shadow-panel">
          <h2 className="text-lg font-semibold text-foreground">
            No RSVP responses yet
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            RSVP responses for this invitation will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
              <label className="sr-only" htmlFor="rsvp-search">
                Search RSVP responses by guest name
              </label>
              <input
                className="admin-control admin-search-control pl-10!"
                id="rsvp-search"
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder="Search by guest name"
                type="search"
                value={query}
              />
            </div>

            <div className="sm:w-56">
              <AdminSelect
                id="rsvp-status-filter"
                label="Filter by RSVP status"
                onValueChange={(value) => {
                  if (isRsvpFilter(value)) {
                    setStatusFilter(value);
                  }
                }}
                options={statusOptions}
                value={statusFilter}
              />
            </div>
          </div>

          <p aria-live="polite" className="text-sm text-muted-foreground">
            Showing {filteredResponses.length} of {responses.length}{" "}
            {responses.length === 1 ? "response" : "responses"}
          </p>

          {filteredResponses.length === 0 ? (
            <div className="rounded-card border border-border bg-surface p-8 text-center">
              <h2 className="font-semibold text-foreground">
                No matching responses
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Try a different guest name or RSVP status.
              </p>
              <button
                className="mt-4 min-h-10 rounded-control px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("all");
                }}
                type="button"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredResponses.map((response) => (
                <li
                  className="rounded-card border border-border bg-surface p-5 shadow-panel sm:p-6"
                  key={response.id}
                >
                  <article className="space-y-4">
                    <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <h2 className="wrap-break-word text-lg font-semibold text-foreground">
                        {response.guest_name}
                      </h2>
                      <RsvpStatusBadge status={response.attendance_status} />
                    </header>

                    <dl className="grid gap-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-muted-foreground">Guest count</dt>
                        <dd className="font-medium text-foreground">
                          {response.guest_count}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Submitted</dt>
                        <dd className="font-medium text-foreground">
                          <time dateTime={response.submitted_at}>
                            {formatSubmittedAt(response.submitted_at)}
                          </time>
                        </dd>
                      </div>
                    </dl>

                    {response.message && (
                      <div className="border-t border-border pt-3">
                        <h3 className="text-sm font-medium text-foreground">
                          Message
                        </h3>
                        <p className="mt-1 whitespace-pre-wrap wrap-break-word text-sm text-muted-foreground">
                          {response.message}
                        </p>
                      </div>
                    )}
                  </article>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function RsvpCount({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-card border border-border bg-surface p-4 shadow-panel">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
        {value}
      </dd>
    </div>
  );
}

function RsvpStatusBadge({ status }: { status: RsvpStatus }) {
  const classes =
    status === "attending"
      ? "border-accent bg-accent text-accent-foreground"
      : status === "not_attending"
        ? "border-border bg-surface-muted text-muted-foreground"
        : "border-border bg-surface text-foreground";

  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full border px-2.5 text-xs font-medium ${classes}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function getRsvpCounts(responses: InvitationRsvp[]) {
  return {
    total: responses.length,
    attending: responses.filter(
      (response) => response.attendance_status === "attending",
    ).length,
    not_attending: responses.filter(
      (response) => response.attendance_status === "not_attending",
    ).length,
    uncertain: responses.filter(
      (response) => response.attendance_status === "uncertain",
    ).length,
  };
}

function formatSubmittedAt(value: string) {
  const submittedAt = new Date(value);

  if (Number.isNaN(submittedAt.getTime())) {
    return "Time unavailable";
  }

  return `${new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(submittedAt)} UTC`;
}

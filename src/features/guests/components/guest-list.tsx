"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Pencil, Search, UserRound } from "lucide-react";
import {
  AdminSelect,
  type AdminSelectOption,
} from "@/components/admin/admin-select";
import type { RsvpStatus } from "@/features/rsvps/types";
import { GuestDistributionControls } from "./guest-distribution-controls";
import { GuestPersonalizedLinkControl } from "./guest-personalized-link-control";
import { exportInvitationGuestsCsvAction } from "../actions";
import type { GuestDistributionStatus, InvitationGuest } from "../types";

type GuestListProps = {
  guests: InvitationGuest[];
  invitationId: string;
};

const distributionStatusOptions: readonly AdminSelectOption[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "sent", label: "Sent" },
];

function escapeCsvField(value: string | null) {
  return `"${(value ?? "").replace(/"/g, '""')}"`;
}

function matchesPhoneNumber(phoneNumber: string | null, query: string) {
  if (!phoneNumber || !/^[+\d\s().-]+$/.test(query) || !/\d/.test(query)) {
    return false;
  }

  const digits = query.replace(/\D/g, "");
  const candidates = [digits];

  if (digits.startsWith("0")) {
    candidates.push(`62${digits.slice(1)}`);
  } else if (digits.startsWith("8")) {
    candidates.push(`62${digits}`);
  }

  return candidates.some((candidate) => phoneNumber.includes(candidate));
}

function formatDistributionUpdate(timestamp: string) {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    hour12: false,
  }).format(date);
}

function getRsvpSummary(guests: InvitationGuest[]) {
  const attending = guests.filter((guest) => guest.rsvpStatus === "attending");

  return {
    total: guests.length,
    attending: attending.length,
    attendeeCount: attending.reduce(
      (total, guest) => total + (guest.rsvpGuestCount ?? 0),
      0,
    ),
    notAttending: guests.filter(
      (guest) => guest.rsvpStatus === "not_attending",
    ).length,
    uncertain: guests.filter((guest) => guest.rsvpStatus === "uncertain").length,
    noResponse: guests.filter((guest) => guest.rsvpStatus === null).length,
  };
}

function getRsvpStatusLabel(status: RsvpStatus | null) {
  switch (status) {
    case "attending":
      return "Attending";
    case "not_attending":
      return "Declined";
    case "uncertain":
      return "Uncertain";
    default:
      return "No response";
  }
}

export function GuestList({ guests, invitationId }: GuestListProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | GuestDistributionStatus
  >("all");
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredGuests = guests.filter((guest) => {
    const matchesQuery =
      normalizedQuery.length === 0 ||
      guest.name.toLowerCase().includes(normalizedQuery) ||
      matchesPhoneNumber(guest.phoneNumber, query.trim()) ||
      guest.category?.toLowerCase().includes(normalizedQuery);

    return (
      matchesQuery &&
      (statusFilter === "all" || guest.distributionStatus === statusFilter)
    );
  });
  const rsvpSummary = getRsvpSummary(guests);

  async function exportCsv() {
    setIsExporting(true);
    setExportMessage(null);

    try {
      const result = await exportInvitationGuestsCsvAction(invitationId);

      if (!result.success) {
        setExportMessage({ type: "error", message: result.message });
        return;
      }

      const rows = [
        [
          "Guest name",
          "Phone number",
          "Category",
          "Distribution status",
          "Personalized invitation URL",
        ],
        ...result.guests.map((guest) => [
          guest.name,
          guest.phoneNumber,
          guest.category,
          guest.distributionStatus === "sent" ? "Sent" : "Pending",
          new URL(guest.personalizedPath, window.location.origin).toString(),
        ]),
      ];
      const csv = rows
        .map((row) => row.map(escapeCsvField).join(","))
        .join("\r\n");
      const blob = new Blob([`\uFEFF${csv}`], {
        type: "text/csv;charset=utf-8",
      });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = result.filename;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      setExportMessage({ type: "success", message: "Guest list exported." });
    } catch {
      setExportMessage({
        type: "error",
        message: "Unable to export this guest list. Please try again.",
      });
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="space-y-4">
      <section aria-label="Guest RSVP summary">
        <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <RsvpSummaryCount label="Total guests" value={rsvpSummary.total} />
          <RsvpSummaryCount
            label="Attending guests"
            value={rsvpSummary.attending}
          />
          <RsvpSummaryCount
            label="Expected attendees"
            value={rsvpSummary.attendeeCount}
          />
          <RsvpSummaryCount
            label="Declined"
            value={rsvpSummary.notAttending}
          />
          <RsvpSummaryCount label="Uncertain" value={rsvpSummary.uncertain} />
          <RsvpSummaryCount label="No response" value={rsvpSummary.noResponse} />
        </dl>
      </section>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_13rem_auto]">
        <div className="relative min-w-0">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <label className="sr-only" htmlFor="guest-search">
            Search guests by name, phone number, or category
          </label>
          <input
            className="admin-control admin-search-control pl-10!"
            id="guest-search"
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Search by name or phone number"
            type="search"
            value={query}
          />
        </div>

        <AdminSelect
          id="guest-distribution-filter"
          label="Filter by distribution status"
          onValueChange={(value) => {
            if (value === "all" || value === "pending" || value === "sent") {
              setStatusFilter(value);
            }
          }}
          options={distributionStatusOptions}
          value={statusFilter}
        />

        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isExporting}
          onClick={exportCsv}
          type="button"
        >
          <Download aria-hidden="true" className="h-4 w-4" />
          {isExporting ? "Exporting..." : "Export CSV"}
        </button>
      </div>

      {exportMessage && (
        <p
          aria-live="polite"
          className={`text-sm ${
            exportMessage.type === "error"
              ? "text-destructive"
              : "text-muted-foreground"
          }`}
          role={exportMessage.type === "error" ? "alert" : "status"}
        >
          {exportMessage.message}
        </p>
      )}

      {guests.length === 0 ? (
        <div className="rounded-card border border-border bg-surface p-8 text-center shadow-panel">
          <h2 className="text-lg font-semibold text-foreground">
            No guests yet
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Add guests to keep this invitation&apos;s guest list organized.
          </p>
          <Link
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            href={`/admin/invitations/${invitationId}/guests/new`}
          >
            Add the first guest
          </Link>
        </div>
      ) : filteredGuests.length === 0 ? (
        <div className="rounded-card border border-border bg-surface p-8 text-center">
          <h2 className="font-semibold text-foreground">No matching guests</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try a different name, phone number, or distribution status.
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
        <>
          <p className="text-sm text-muted-foreground">
            Showing {filteredGuests.length} of {guests.length}{" "}
            {guests.length === 1 ? "guest" : "guests"}
          </p>
          <ul className="space-y-3">
            {filteredGuests.map((guest) => {
              const statusUpdatedAt = guest.distributionStatusUpdatedAt
                ? formatDistributionUpdate(guest.distributionStatusUpdatedAt)
                : null;

              return (
                <li
                  className="rounded-card border border-border bg-surface p-5 shadow-panel sm:p-6"
                  key={guest.id}
                >
                  <article className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <UserRound
                        aria-hidden="true"
                        className="mt-1 h-5 w-5 shrink-0 text-muted-foreground"
                      />
                      <div className="min-w-0 space-y-2">
                        <h2 className="wrap-break-word font-semibold text-foreground">
                          {guest.name}
                        </h2>
                        <p className="wrap-break-word text-sm text-muted-foreground">
                          WhatsApp: {guest.phoneNumber ?? "Not provided"}
                        </p>
                        {guest.category && (
                          <p className="wrap-break-word text-sm text-muted-foreground">
                            Category: {guest.category}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex min-h-7 items-center rounded-full px-3 text-xs font-medium ${
                              guest.distributionStatus === "sent"
                                ? "bg-accent text-accent-foreground"
                                : "bg-surface-muted text-muted-foreground"
                            }`}
                          >
                            {guest.distributionStatus === "sent"
                              ? "Sent"
                              : "Pending"}
                          </span>
                          {statusUpdatedAt && (
                            <p className="text-xs text-muted-foreground">
                              Last status update: {statusUpdatedAt} WIB
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            RSVP
                          </span>
                          <RsvpStatusBadge status={guest.rsvpStatus} />
                          {guest.rsvpGuestCount !== null && (
                            <span className="text-xs text-muted-foreground">
                              {guest.rsvpGuestCount}{" "}
                              {guest.rsvpGuestCount === 1
                                ? "attendee"
                                : "attendees"}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex min-w-0 flex-col gap-3 sm:items-end">
                      <GuestDistributionControls
                        distributionStatus={guest.distributionStatus}
                        guestId={guest.id}
                        guestName={guest.name}
                        invitationId={invitationId}
                        phoneNumber={guest.phoneNumber}
                      />
                      <GuestPersonalizedLinkControl
                        guestId={guest.id}
                        invitationId={invitationId}
                      />
                      <Link
                        className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover sm:self-end"
                        href={`/admin/invitations/${invitationId}/guests/${guest.id}/edit`}
                      >
                        <Pencil aria-hidden="true" className="h-4 w-4" />
                        Edit
                      </Link>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

function RsvpSummaryCount({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-card border border-border bg-surface p-4 shadow-panel">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
        {value}
      </dd>
    </div>
  );
}

function RsvpStatusBadge({ status }: { status: RsvpStatus | null }) {
  const classes =
    status === "attending"
      ? "bg-accent text-accent-foreground"
      : status === null
        ? "bg-surface-muted text-muted-foreground"
        : "bg-surface text-foreground";

  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full border border-border px-2.5 text-xs font-medium ${classes}`}
    >
      {getRsvpStatusLabel(status)}
    </span>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ClipboardCheck,
  MessageCircle,
  Pencil,
  Search,
  Users,
} from "lucide-react";
import {
  AdminSelect,
  type AdminSelectOption,
} from "@/components/admin/admin-select";
import type { InvitationStatus, InvitationSummary } from "../types";

type InvitationListProps = {
  invitations: InvitationSummary[];
};

type StatusFilter = InvitationStatus | "all";

const statusFilterOptions: readonly AdminSelectOption[] = [
  { value: "all", label: "All statuses" },
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

function isStatusFilter(value: string): value is StatusFilter {
  return (
    value === "all" ||
    value === "draft" ||
    value === "published" ||
    value === "archived"
  );
}

export function InvitationList({ invitations }: InvitationListProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredInvitations = invitations.filter((invitation) => {
    const matchesQuery =
      normalizedQuery.length === 0 ||
      invitation.title.toLowerCase().includes(normalizedQuery) ||
      invitation.slug.toLowerCase().includes(normalizedQuery);
    const matchesStatus =
      statusFilter === "all" || invitation.status === statusFilter;

    return matchesQuery && matchesStatus;
  });

  if (invitations.length === 0) {
    return (
      <div className="rounded-card border border-border bg-surface p-8 text-center shadow-panel">
        <h2 className="text-lg font-semibold text-foreground">
          No invitations yet
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Create a draft to get started. Couple details can be added later.
        </p>
        <Link
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          href="/admin/invitations/new"
        >
          Create your first invitation
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <label className="sr-only" htmlFor="invitation-search">
            Search invitations
          </label>
          <input
            className="admin-control admin-search-control pl-10!"
            id="invitation-search"
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Search by title or slug"
            type="search"
            value={query}
          />
        </div>

        <div className="sm:w-52">
          <AdminSelect
            id="invitation-status-filter"
            label="Filter by status"
            onValueChange={(value) => {
              if (isStatusFilter(value)) {
                setStatusFilter(value);
              }
            }}
            options={statusFilterOptions}
            value={statusFilter}
          />
        </div>
      </div>

      {filteredInvitations.length === 0 ? (
        <div className="rounded-card border border-border bg-surface p-8 text-center">
          <h2 className="font-semibold text-foreground">
            No matching invitations
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try a different search or status filter.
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
            {filteredInvitations.length}{" "}
            {filteredInvitations.length === 1 ? "invitation" : "invitations"}
          </p>
          <ul className="space-y-3">
            {filteredInvitations.map((invitation) => (
              <li
                className="rounded-card border border-border bg-surface p-5 shadow-panel sm:p-6"
                key={invitation.id}
              >
                <article className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="truncate text-lg font-semibold text-foreground">
                        {invitation.title}
                      </h2>
                      <InvitationStatusBadge status={invitation.status} />
                    </div>
                    <p className="break-all text-sm text-muted-foreground">
                      /invitation/{invitation.slug}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Created{" "}
                      <time dateTime={invitation.created_at}>
                        {formatDate(invitation.created_at)}
                      </time>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 self-start sm:self-center">
                    <Link
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
                      href={`/admin/invitations/${invitation.id}/guests`}
                    >
                      <Users aria-hidden="true" className="h-4 w-4" />
                      Guests
                    </Link>
                    <Link
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
                      href={`/admin/invitations/${invitation.id}/events`}
                    >
                      <CalendarDays aria-hidden="true" className="h-4 w-4" />
                      Events
                    </Link>
                    <Link
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
                      href={`/admin/invitations/${invitation.id}/rsvps`}
                    >
                      <ClipboardCheck aria-hidden="true" className="h-4 w-4" />
                      RSVPs
                    </Link>
                    <Link
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
                      href={`/admin/invitations/${invitation.id}/wishes`}
                    >
                      <MessageCircle aria-hidden="true" className="h-4 w-4" />
                      Wishes
                    </Link>
                    <Link
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
                      href={`/admin/invitations/${invitation.id}/edit`}
                    >
                      <Pencil aria-hidden="true" className="h-4 w-4" />
                      Edit
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function InvitationStatusBadge({ status }: { status: InvitationStatus }) {
  const label = status[0].toUpperCase() + status.slice(1);
  const classes =
    status === "published"
      ? "bg-accent text-accent-foreground"
      : "bg-surface-muted text-muted-foreground";

  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full px-2.5 text-xs font-medium ${classes}`}
    >
      {label}
    </span>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

"use client";

import { useState } from "react";
import { AdminSelect, type AdminSelectOption } from "@/components/admin/admin-select";
import {
  WISH_MODERATION_STATUSES,
  type InvitationWish,
  type WishModerationStatus,
} from "../types";
import { WishModerationControl } from "./wish-moderation-control";

type WishModerationFilter = WishModerationStatus | "all";

const statusLabels: Record<WishModerationStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

const statusOptions: readonly AdminSelectOption[] = [
  { value: "all", label: "All statuses" },
  ...WISH_MODERATION_STATUSES.map((status) => ({
    value: status,
    label: statusLabels[status],
  })),
];

function isWishModerationFilter(
  value: string,
): value is WishModerationFilter {
  return (
    value === "all" ||
    WISH_MODERATION_STATUSES.some((status) => status === value)
  );
}

export function WishModerationList({
  invitationId,
  wishes,
}: {
  invitationId: string;
  wishes: InvitationWish[];
}) {
  const [statusFilter, setStatusFilter] =
    useState<WishModerationFilter>("pending");
  const filteredWishes = wishes.filter(
    (wish) =>
      statusFilter === "all" || wish.moderation_status === statusFilter,
  );
  const counts = {
    total: wishes.length,
    pending: wishes.filter((wish) => wish.moderation_status === "pending")
      .length,
    approved: wishes.filter((wish) => wish.moderation_status === "approved")
      .length,
    rejected: wishes.filter((wish) => wish.moderation_status === "rejected")
      .length,
  };

  return (
    <div className="space-y-5">
      <section aria-label="Wish moderation summary">
        <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <WishCount label="Total wishes" value={counts.total} />
          <WishCount label="Pending review" value={counts.pending} />
          <WishCount label="Approved" value={counts.approved} />
          <WishCount label="Rejected" value={counts.rejected} />
        </dl>
      </section>

      <div className="max-w-xs">
        <AdminSelect
          id="wish-moderation-filter"
          label="Filter by moderation status"
          onValueChange={(value) => {
            if (isWishModerationFilter(value)) {
              setStatusFilter(value);
            }
          }}
          options={statusOptions}
          value={statusFilter}
        />
      </div>

      {filteredWishes.length === 0 ? (
        <div className="rounded-card border border-border bg-surface p-8 text-center shadow-panel">
          <h2 className="text-lg font-semibold text-foreground">
            {wishes.length === 0
              ? "No wishes submitted yet"
              : `No ${statusFilter === "all" ? "" : `${statusLabels[statusFilter]} `}wishes`}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {wishes.length === 0
              ? "Submitted wishes will appear here for review."
              : "Choose another status to see more wishes."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredWishes.map((wish) => (
            <li
              className="rounded-card border border-border bg-surface p-5 shadow-panel sm:p-6"
              key={wish.id}
            >
              <article className="space-y-4">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <h2 className="wrap-break-word font-semibold text-foreground">
                      {wish.sender_name}
                    </h2>
                    <time
                      className="text-sm text-muted-foreground"
                      dateTime={wish.created_at}
                    >
                      {formatWishDate(wish.created_at)}
                    </time>
                  </div>
                  <WishStatusBadge status={wish.moderation_status} />
                </header>

                <blockquote className="whitespace-pre-wrap wrap-break-word border-t border-border pt-4 text-sm leading-6 text-foreground">
                  {wish.message}
                </blockquote>

                <WishModerationControl
                  invitationId={invitationId}
                  wish={wish}
                />
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function WishCount({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-card border border-border bg-surface p-4 shadow-panel">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
        {value}
      </dd>
    </div>
  );
}

function WishStatusBadge({ status }: { status: WishModerationStatus }) {
  const classes =
    status === "approved"
      ? "bg-accent text-accent-foreground"
      : status === "pending"
        ? "bg-surface-muted text-muted-foreground"
        : "bg-surface text-muted-foreground";

  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full border border-border px-2.5 text-xs font-medium ${classes}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function formatWishDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

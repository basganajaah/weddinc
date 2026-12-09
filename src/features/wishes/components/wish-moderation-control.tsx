"use client";

import { useActionState } from "react";
import { updateInvitationWishModerationAction } from "../admin-actions";
import type {
  InvitationWish,
  WishModerationActionState,
  WishModerationStatus,
} from "../types";

const initialState: WishModerationActionState = {
  status: "idle",
  message: null,
};

const statusLabels: Record<WishModerationStatus, string> = {
  pending: "Mark as pending",
  approved: "Approve",
  rejected: "Reject",
};

export function WishModerationControl({
  invitationId,
  wish,
}: {
  invitationId: string;
  wish: InvitationWish;
}) {
  const actions = (["pending", "approved", "rejected"] as const).filter(
    (status) => status !== wish.moderation_status,
  );
  const action = updateInvitationWishModerationAction.bind(
    null,
    invitationId,
    wish.id,
  );
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <div>
      <form action={formAction} className="flex flex-wrap gap-2">
        {actions.map((status) => (
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-control border border-border bg-surface px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isPending}
            key={status}
            name="status"
            type="submit"
            value={status}
          >
            {isPending ? "Updating..." : statusLabels[status]}
          </button>
        ))}
      </form>
      {state.message && (
        <p
          aria-live="polite"
          className={
            state.status === "error"
              ? "mt-2 text-sm text-destructive"
              : "mt-2 text-sm text-muted-foreground"
          }
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      )}
    </div>
  );
}

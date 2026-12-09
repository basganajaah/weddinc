"use client";

import { useState, useTransition } from "react";
import { Globe, GlobeLock } from "lucide-react";
import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog";
import type { InvitationStatus } from "../types";

type PublicationAction = (formData: FormData) => Promise<void>;

type PublicationControlsProps = {
  status: InvitationStatus;
  canPublish: boolean;
  publishAction: PublicationAction;
  unpublishAction: PublicationAction;
};

export function PublicationControls({
  status,
  canPublish,
  publishAction,
  unpublishAction,
}: PublicationControlsProps) {
  const [confirmMode, setConfirmMode] = useState<"publish" | "unpublish" | null>(
    null,
  );
  const [isPending, startTransition] = useTransition();

  if (status === "archived") {
    return (
      <p className="rounded-control border border-border bg-surface-muted px-4 py-3 text-sm text-muted-foreground">
        Archived invitations cannot be published or unpublished.
      </p>
    );
  }

  function handleConfirm() {
    if (!confirmMode) {
      return;
    }

    const action = confirmMode === "publish" ? publishAction : unpublishAction;
    startTransition(async () => {
      await action(new FormData());
      setConfirmMode(null);
    });
  }

  return (
    <>
      {status === "published" ? (
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-interactive-hover"
          onClick={() => setConfirmMode("unpublish")}
          type="button"
        >
          <GlobeLock aria-hidden="true" className="h-4 w-4" />
          Unpublish invitation
        </button>
      ) : (
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!canPublish}
          onClick={() => setConfirmMode("publish")}
          type="button"
        >
          <Globe aria-hidden="true" className="h-4 w-4" />
          Publish invitation
        </button>
      )}

      <AdminConfirmDialog
        confirmLabel={
          confirmMode === "unpublish"
            ? "Unpublish invitation"
            : "Publish invitation"
        }
        description={
          confirmMode === "unpublish"
            ? "Unpublish this invitation? Its public URL will no longer be accessible to guests."
            : "Publish this invitation and make it publicly accessible?"
        }
        isPending={isPending}
        onCancel={() => setConfirmMode(null)}
        onConfirm={handleConfirm}
        open={confirmMode !== null}
        title={
          confirmMode === "unpublish"
            ? "Unpublish invitation?"
            : "Publish invitation?"
        }
      />
    </>
  );
}

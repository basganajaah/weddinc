"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

type AdminConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: "default" | "destructive";
  isPending?: boolean;
  errorMessage?: string | null;
  onCancel: () => void;
  onConfirm?: () => void;
  confirmAction?: (formData: FormData) => void;
  children?: ReactNode;
};

export function AdminConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  variant = "default",
  isPending = false,
  errorMessage = null,
  onCancel,
  onConfirm,
  confirmAction,
  children,
}: AdminConfirmDialogProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    cancelButtonRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) {
        event.preventDefault();
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPending, onCancel, open]);

  if (!open) {
    return null;
  }

  const confirmButtonClass =
    variant === "destructive"
      ? "inline-flex min-h-10 items-center justify-center rounded-control bg-destructive px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      : "inline-flex min-h-10 items-center justify-center rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div
      aria-describedby="admin-confirm-dialog-description"
      aria-labelledby="admin-confirm-dialog-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isPending) {
          onCancel();
        }
      }}
      role="alertdialog"
    >
      <div className="w-full max-w-md rounded-card border border-border bg-surface p-5 shadow-panel sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2
            className="text-base font-semibold text-foreground"
            id="admin-confirm-dialog-title"
          >
            {title}
          </h2>
          <button
            aria-label="Close confirmation dialog"
            className="inline-flex size-8 items-center justify-center rounded-control border border-border text-muted-foreground transition-colors hover:bg-interactive-hover hover:text-foreground disabled:opacity-50"
            disabled={isPending}
            onClick={onCancel}
            type="button"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <p
          className="mt-2 text-sm leading-relaxed text-muted-foreground"
          id="admin-confirm-dialog-description"
        >
          {description}
        </p>

        {children}

        {errorMessage && (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {errorMessage}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            ref={cancelButtonRef}
            className="inline-flex min-h-10 items-center justify-center rounded-control border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isPending}
            onClick={onCancel}
            type="button"
          >
            {cancelLabel}
          </button>

          {confirmAction ? (
            <form action={confirmAction}>
              <button
                className={confirmButtonClass}
                disabled={isPending}
                type="submit"
              >
                {isPending ? "Please wait..." : confirmLabel}
              </button>
            </form>
          ) : (
            <button
              className={confirmButtonClass}
              disabled={isPending}
              onClick={onConfirm}
              type="button"
            >
              {isPending ? "Please wait..." : confirmLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

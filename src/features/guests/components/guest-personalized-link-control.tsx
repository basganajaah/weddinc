"use client";

import { useState } from "react";
import { Check, Copy, Link2 } from "lucide-react";
import { getPersonalizedGuestLinkAction } from "../actions";

type GuestPersonalizedLinkControlProps = {
  guestId: string;
  invitationId: string;
};

export function GuestPersonalizedLinkControl({
  guestId,
  invitationId,
}: GuestPersonalizedLinkControlProps) {
  const [link, setLink] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const inputId = `personalized-link-${guestId}`;

  async function showLink() {
    setIsLoading(true);
    setErrorMessage(null);
    setCopyMessage(null);

    try {
      const result = await getPersonalizedGuestLinkAction(
        invitationId,
        guestId,
      );

      if (!result.success) {
        setErrorMessage(result.message);
        return;
      }

      setLink(new URL(result.path, window.location.origin).toString());
    } catch {
      setErrorMessage("Unable to load this guest link. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function hideLink() {
    setLink(null);
    setCopyMessage(null);
    setErrorMessage(null);
  }

  async function copyLink() {
    if (!link) {
      return;
    }

    setCopyMessage(null);

    try {
      await navigator.clipboard.writeText(link);
      setCopyMessage("Personalized link copied.");
    } catch {
      setCopyMessage(
        "Could not copy the link. Select and copy it from the field.",
      );
    }
  }

  return (
    <div className="min-w-0 space-y-2">
      {link ? (
        <>
          <label
            className="block text-xs font-medium text-muted-foreground"
            htmlFor={inputId}
          >
            Personalized invitation link
          </label>
          <input
            className="admin-control min-w-0"
            id={inputId}
            readOnly
            value={link}
          />
          <div className="flex flex-wrap gap-2 justify-end">
            <button
              className="inline-flex min-h-9 items-center justify-center gap-2 rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
              onClick={copyLink}
              type="button"
            >
              <Copy aria-hidden="true" className="h-4 w-4" />
              Copy link
            </button>
            <button
              className="inline-flex min-h-9 items-center justify-center rounded-control px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-interactive-hover hover:text-foreground"
              onClick={hideLink}
              type="button"
            >
              Hide link
            </button>
          </div>
        </>
      ) : (
        <button
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isLoading}
          onClick={showLink}
          type="button"
        >
          <Link2 aria-hidden="true" className="h-4 w-4" />
          {isLoading ? "Loading link..." : "Show personalized link"}
        </button>
      )}

      {errorMessage && (
        <p aria-live="polite" className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      )}
      {copyMessage && (
        <p
          aria-live="polite"
          className={`flex items-center gap-1 text-sm justify-end ${
            copyMessage === "Personalized link copied."
              ? "text-foreground"
              : "text-destructive"
          }`}
          role="status"
        >
          {copyMessage === "Personalized link copied." && (
            <Check aria-hidden="true" className="h-4 w-4" />
          )}
          {copyMessage}
        </p>
      )}
    </div>
  );
}

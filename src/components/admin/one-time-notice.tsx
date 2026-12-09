"use client";

import { useEffect } from "react";

type OneTimeNoticeProps = {
  notice: string | null;
  message: string | null;
};

export function OneTimeNotice({ notice, message }: OneTimeNoticeProps) {
  useEffect(() => {
    if (notice === null) {
      return;
    }

    const url = new URL(window.location.href);

    if (!url.searchParams.has("notice")) {
      return;
    }

    url.searchParams.delete("notice");
    window.history.replaceState(
      null,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, [notice]);

  if (message === null) {
    return null;
  }

  return (
    <p
      aria-live="polite"
      className="rounded-control border border-border bg-surface-muted px-4 py-3 text-sm text-foreground"
      role="status"
    >
      {message}
    </p>
  );
}

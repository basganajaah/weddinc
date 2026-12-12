"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { InvitationLanguage } from "@/features/invitations/schemas/settings-schema";
import { getInvitationTranslations } from "../i18n/invitation-translations";

type CopyAccountButtonProps = {
  accountNumber: string;
  language?: InvitationLanguage;
};

export function CopyAccountButton({
  accountNumber,
  language = "en",
}: CopyAccountButtonProps) {
  const t = getInvitationTranslations(language);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopied(true);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = accountNumber;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
    }
  }

  return (
    <button
      aria-live="polite"
      className="invitation-copy-account-btn"
      data-copied={copied ? "true" : undefined}
      onClick={handleCopy}
      type="button"
    >
      {copied ? (
        <>
          <Check aria-hidden="true" size={15} />
          <span>{t.gift.copiedButton}</span>
        </>
      ) : (
        <>
          <Copy aria-hidden="true" size={15} />
          <span>{t.gift.copyButton}</span>
        </>
      )}
    </button>
  );
}

"use client";

import { useState } from "react";
import { Check, Clock3, MessageCircle } from "lucide-react";
import {
  getWhatsAppInvitationDetailsAction,
  updateGuestDistributionStatusAction,
} from "../actions";
import type { GuestDistributionStatus } from "../types";

type GuestDistributionControlsProps = {
  guestId: string;
  guestName: string;
  invitationId: string;
  phoneNumber: string | null;
  distributionStatus: GuestDistributionStatus;
};

export function GuestDistributionControls({
  guestId,
  guestName,
  invitationId,
  phoneNumber,
  distributionStatus,
}: GuestDistributionControlsProps) {
  const [busyAction, setBusyAction] = useState<"status" | "whatsapp" | null>(
    null,
  );
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [whatsAppFallbackUrl, setWhatsAppFallbackUrl] = useState<string | null>(
    null,
  );

  async function updateStatus() {
    setBusyAction("status");
    setFeedback(null);
    setWhatsAppFallbackUrl(null);

    try {
      const nextStatus = distributionStatus === "sent" ? "pending" : "sent";
      const result = await updateGuestDistributionStatusAction(
        invitationId,
        guestId,
        nextStatus,
      );

      setFeedback(
        result.success
          ? {
              type: "success",
              message:
                nextStatus === "sent"
                  ? "Marked as Sent."
                  : "Marked as Pending.",
            }
          : { type: "error", message: result.message },
      );
    } catch {
      setFeedback({
        type: "error",
        message: "Unable to update this guest's status. Please try again.",
      });
    } finally {
      setBusyAction(null);
    }
  }

  async function openWhatsApp() {
    const popup = window.open("about:blank", "_blank");
    setBusyAction("whatsapp");
    setFeedback(null);
    setWhatsAppFallbackUrl(null);

    try {
      const details = await getWhatsAppInvitationDetailsAction(
        invitationId,
        guestId,
      );

      if (!details.success) {
        popup?.close();
        setFeedback({ type: "error", message: details.message });
        return;
      }

      const invitationUrl = new URL(
        details.personalizedPath,
        window.location.origin,
      ).toString();
      const message = [
        `Halo ${details.guestName},`,
        `Dengan penuh sukacita, kami mengundang Anda untuk hadir di acara pernikahan ${details.invitationTitle}.`,
        ...(details.groomName && details.brideName
          ? [
              `Merupakan suatu kehormatan bagi kami apabila Anda berkenan hadir dan turut menjadi bagian dari hari bahagia ${details.groomName} dan ${details.brideName}.`,
            ]
          : []),
        `Silakan buka undangan pribadi Anda melalui tautan berikut:`,
        invitationUrl,
        `Terima kasih atas perhatian dan doa restunya.`,
      ].join("\n\n");

      const whatsAppUrl = new URL(`https://wa.me/${details.phoneNumber}`);
      whatsAppUrl.searchParams.set("text", message);

      if (popup) {
        popup.opener = null;
        popup.location.href = whatsAppUrl.toString();
        setFeedback({
          type: "success",
          message: "WhatsApp opened with a draft. Send the message manually.",
        });
      } else {
        setWhatsAppFallbackUrl(whatsAppUrl.toString());
        setFeedback({
          type: "success",
          message: "Your WhatsApp message is ready to open.",
        });
      }
    } catch {
      popup?.close();
      setFeedback({
        type: "error",
        message: "Unable to prepare the WhatsApp message. Please try again.",
      });
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="min-w-0 space-y-2 sm:text-right">
      <div className="flex flex-wrap gap-2 sm:justify-end">
        <button
          aria-describedby={
            phoneNumber ? undefined : `guest-whatsapp-help-${guestId}`
          }
          aria-label={`Open WhatsApp to invite ${guestName}`}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover disabled:cursor-not-allowed disabled:opacity-60"
          disabled={busyAction !== null || !phoneNumber}
          onClick={openWhatsApp}
          type="button"
        >
          <MessageCircle aria-hidden="true" className="h-4 w-4" />
          {busyAction === "whatsapp" ? "Preparing..." : "Open WhatsApp"}
        </button>
        <button
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover disabled:cursor-not-allowed disabled:opacity-60"
          disabled={busyAction !== null}
          onClick={updateStatus}
          type="button"
        >
          {distributionStatus === "sent" ? (
            <Clock3 aria-hidden="true" className="h-4 w-4" />
          ) : (
            <Check aria-hidden="true" className="h-4 w-4" />
          )}
          {busyAction === "status"
            ? "Saving..."
            : distributionStatus === "sent"
              ? "Mark as Pending"
              : "Mark as Sent"}
        </button>
      </div>

      {!phoneNumber && (
        <p
          className="text-sm text-muted-foreground"
          id={`guest-whatsapp-help-${guestId}`}
        >
          Add a phone number to enable WhatsApp.
        </p>
      )}

      {whatsAppFallbackUrl && (
        <a
          className="inline-flex min-h-10 items-center justify-center rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover"
          href={whatsAppFallbackUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          Continue to WhatsApp
        </a>
      )}

      {feedback && (
        <p
          aria-live="polite"
          className={`text-sm ${
            feedback.type === "error"
              ? "text-destructive"
              : "text-muted-foreground"
          }`}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
}

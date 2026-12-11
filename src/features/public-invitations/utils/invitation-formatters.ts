import { invitationGiftInformationSchema } from "@/features/invitations/schemas/settings-schema";
import type { PublicInvitation } from "../schemas/public-invitation-schema";

export type FormattedDateTime = {
  date: string;
  time: string;
};

export type ParsedGiftInformation = ReturnType<
  typeof invitationGiftInformationSchema.parse
>;

const weddingDateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "full",
  timeZone: "Asia/Jakarta",
});

const weddingTimeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export function formatWeddingDateTime(
  value: string,
): FormattedDateTime | null {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return {
    date: weddingDateFormatter.format(date),
    time: weddingTimeFormatter.format(date),
  };
}

export function getUpcomingEvent(
  invitation: PublicInvitation,
  nowMs: number = Date.now(),
) {
  return (
    invitation.events
      .map((event) => ({ event, time: Date.parse(event.start_at) }))
      .filter(({ time }) => Number.isFinite(time) && time > nowMs)
      .sort((left, right) => left.time - right.time)[0]?.event ?? null
  );
}

export function getSafeExternalUrl(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);

    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export function getEventTypeLabel(value: string): string {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function hasGiftInformation(gift: ParsedGiftInformation): boolean {
  const hasCompleteAccount = Boolean(
    gift.bank_name && gift.account_holder && gift.account_number,
  );

  return hasCompleteAccount || Boolean(gift.note);
}

export function parseVisibleGiftInformation(
  settings: PublicInvitation["settings"],
): ParsedGiftInformation | null {
  if (!settings?.show_gift) {
    return null;
  }

  const parsed = invitationGiftInformationSchema.safeParse(
    settings.configuration.gift,
  );

  if (!parsed.success || !hasGiftInformation(parsed.data)) {
    return null;
  }

  return parsed.data;
}

export function formatParentNamesLine(
  role: "groom" | "bride",
  fatherName: string | null | undefined,
  motherName: string | null | undefined,
): string | null {
  const names = [fatherName?.trim(), motherName?.trim()].filter(
    (name): name is string => Boolean(name),
  );

  if (names.length === 0) {
    return null;
  }

  const prefix = role === "groom" ? "Son of" : "Daughter of";
  return `${prefix} ${names.join(" & ")}`;
}

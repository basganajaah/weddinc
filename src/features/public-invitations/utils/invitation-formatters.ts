import {
  invitationGiftInformationSchema,
  type InvitationLanguage,
} from "@/features/invitations/schemas/settings-schema";
import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "../i18n/invitation-translations";
import type { PublicInvitation } from "../schemas/public-invitation-schema";

export type FormattedDateTime = {
  date: string;
  time: string;
};

export type ParsedGiftInformation = ReturnType<
  typeof invitationGiftInformationSchema.parse
>;

const weddingDateFormatters: Record<InvitationLanguage, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat("en-US", {
    dateStyle: "full",
    timeZone: "Asia/Jakarta",
  }),
  id: new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeZone: "Asia/Jakarta",
  }),
};

const weddingTimeFormatters: Record<InvitationLanguage, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }),
  id: new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }),
};

export function formatWeddingDateTime(
  value: string,
  language: InvitationLanguage = "en",
): FormattedDateTime | null {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const lang = resolveInvitationLanguage(language);

  return {
    date: weddingDateFormatters[lang].format(date),
    time: weddingTimeFormatters[lang].format(date),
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

export function getEventTypeLabel(
  value: string,
  language: InvitationLanguage = "en",
): string {
  const t = getInvitationTranslations(language);

  if (value === "ceremony") {
    return t.events.types.ceremony;
  }
  if (value === "reception") {
    return t.events.types.reception;
  }
  if (value === "other") {
    return t.events.types.other;
  }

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
  language: InvitationLanguage = "en",
): string | null {
  const names = [fatherName?.trim(), motherName?.trim()].filter(
    (name): name is string => Boolean(name),
  );

  if (names.length === 0) {
    return null;
  }

  const t = getInvitationTranslations(language);
  const prefix = role === "groom" ? t.couple.sonOf : t.couple.daughterOf;
  return `${prefix} ${names.join(" & ")}`;
}

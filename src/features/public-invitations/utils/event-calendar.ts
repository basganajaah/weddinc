import type { InvitationLanguage } from "@/features/invitations/schemas/settings-schema";
import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "../i18n/invitation-translations";
import type { PublicInvitation } from "../schemas/public-invitation-schema";
import {
  getEventTypeLabel,
  getSafeExternalUrl,
} from "./invitation-formatters";

export const DEFAULT_EVENT_TIMEZONE = "Asia/Jakarta";
const DEFAULT_EVENT_DURATION_MS = 2 * 60 * 60 * 1000;
const ICS_MAX_LINE_OCTETS = 75;

export type PublicWeddingEvent = PublicInvitation["events"][number];

export type CalendarEventPayload = {
  uid: string;
  title: string;
  startDate: Date;
  endDate: Date;
  timeZone: string;
  location: string | null;
  description: string | null;
};

type BuildCalendarEventInput = {
  invitation: Pick<PublicInvitation, "slug" | "title" | "couple">;
  event: PublicWeddingEvent;
  language?: InvitationLanguage;
  timeZone?: string;
};

function stripHtmlAndNormalizeText(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\r\n|\r/g, "\n")
    .trim();
}

function getCoupleDisplayName(
  couple: PublicInvitation["couple"],
): string | null {
  if (!couple) {
    return null;
  }

  const groom = couple.groom_name.trim();
  const bride = couple.bride_name.trim();

  if (groom && bride) {
    return `${groom} & ${bride}`;
  }

  return groom || bride || null;
}

function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export function buildCalendarEventPayload({
  invitation,
  event,
  language = "en",
  timeZone = DEFAULT_EVENT_TIMEZONE,
}: BuildCalendarEventInput): CalendarEventPayload | null {
  if (!event.start_at || !event.start_at.trim()) {
    return null;
  }

  const startMs = Date.parse(event.start_at);
  if (!Number.isFinite(startMs)) {
    return null;
  }

  const startDate = new Date(startMs);
  const parsedEndMs =
    event.end_at && event.end_at.trim() ? Date.parse(event.end_at) : Number.NaN;
  const endDate =
    Number.isFinite(parsedEndMs) && parsedEndMs > startMs
      ? new Date(parsedEndMs)
      : new Date(startMs + DEFAULT_EVENT_DURATION_MS);

  const lang = resolveInvitationLanguage(language);
  const t = getInvitationTranslations(lang);
  const safeTimeZone = isValidTimeZone(timeZone)
    ? timeZone
    : DEFAULT_EVENT_TIMEZONE;

  const cleanEventTitle = stripHtmlAndNormalizeText(event.title);
  const coupleName = getCoupleDisplayName(invitation.couple);
  const fallbackTitle =
    cleanEventTitle ||
    getEventTypeLabel(event.event_type, lang) ||
    stripHtmlAndNormalizeText(invitation.title);

  const title =
    coupleName &&
    !fallbackTitle.toLowerCase().includes(coupleName.toLowerCase())
      ? `${fallbackTitle} — ${coupleName}`
      : fallbackTitle;

  const locationParts = [
    stripHtmlAndNormalizeText(event.venue_name),
    stripHtmlAndNormalizeText(event.address),
  ].filter(Boolean);
  const location = locationParts.length > 0 ? locationParts.join(", ") : null;

  const descriptionLines: string[] = [];
  const celebrationTarget =
    coupleName || stripHtmlAndNormalizeText(invitation.title);
  if (celebrationTarget) {
    descriptionLines.push(
      `${t.events.calendarDescriptionPrefix} ${celebrationTarget}`,
    );
  }

  const eventTypeLabel = getEventTypeLabel(event.event_type, lang);
  if (
    eventTypeLabel &&
    !fallbackTitle.toLowerCase().includes(eventTypeLabel.toLowerCase())
  ) {
    descriptionLines.push(eventTypeLabel);
  }

  if (location) {
    descriptionLines.push(location);
  }

  const safeMapsUrl = getSafeExternalUrl(event.maps_url);
  if (safeMapsUrl) {
    descriptionLines.push(safeMapsUrl);
  }

  const description =
    descriptionLines.length > 0 ? descriptionLines.join("\n") : null;

  return {
    uid: `${event.id}@weddinc`,
    title,
    startDate,
    endDate,
    timeZone: safeTimeZone,
    location,
    description,
  };
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatUtcIcsDateTime(date: Date): string {
  return (
    `${date.getUTCFullYear()}` +
    `${pad2(date.getUTCMonth() + 1)}` +
    `${pad2(date.getUTCDate())}T` +
    `${pad2(date.getUTCHours())}` +
    `${pad2(date.getUTCMinutes())}` +
    `${pad2(date.getUTCSeconds())}Z`
  );
}

export function formatZonedIcsDateTime(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "00";

  return (
    `${getPart("year")}${getPart("month")}${getPart("day")}T` +
    `${getPart("hour")}${getPart("minute")}${getPart("second")}`
  );
}

export function buildGoogleCalendarUrl(payload: CalendarEventPayload): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: payload.title,
    dates: `${formatUtcIcsDateTime(payload.startDate)}/${formatUtcIcsDateTime(payload.endDate)}`,
    ctz: payload.timeZone,
  });

  if (payload.description) {
    params.set("details", payload.description);
  }

  if (payload.location) {
    params.set("location", payload.location);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Escapes RFC 5545 TEXT values (\, ;, ,, and line breaks).
 */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

/**
 * Folds a single iCalendar content line to <= 75 UTF-8 octets per RFC 5545 §3.1
 * without splitting multi-byte UTF-8 characters.
 */
export function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= ICS_MAX_LINE_OCTETS) {
    return line;
  }

  const segments: string[] = [];
  let current = "";
  let currentBytes = 0;

  for (const char of line) {
    const charBytes = encoder.encode(char).length;
    const limit = segments.length === 0 ? ICS_MAX_LINE_OCTETS : ICS_MAX_LINE_OCTETS - 1;

    if (currentBytes + charBytes > limit && current.length > 0) {
      segments.push(current);
      current = char;
      currentBytes = charBytes;
    } else {
      current += char;
      currentBytes += charBytes;
    }
  }

  if (current.length > 0) {
    segments.push(current);
  }

  return segments.join("\r\n ");
}

export function buildEventIcsContent(
  payload: CalendarEventPayload,
  now: Date = new Date(),
): string {
  const useJakartaVTimezone = payload.timeZone === "Asia/Jakarta";
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Weddinc//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-TIMEZONE:${payload.timeZone}`,
  ];

  if (useJakartaVTimezone) {
    lines.push(
      "BEGIN:VTIMEZONE",
      "TZID:Asia/Jakarta",
      "X-LIC-LOCATION:Asia/Jakarta",
      "BEGIN:STANDARD",
      "TZOFFSETFROM:+0700",
      "TZOFFSETTO:+0700",
      "TZNAME:WIB",
      "DTSTART:19700101T000000",
      "END:STANDARD",
      "END:VTIMEZONE",
    );
  }

  lines.push(
    "BEGIN:VEVENT",
    `UID:${escapeIcsText(payload.uid)}`,
    `DTSTAMP:${formatUtcIcsDateTime(now)}`,
  );

  if (useJakartaVTimezone) {
    lines.push(
      `DTSTART;TZID=Asia/Jakarta:${formatZonedIcsDateTime(payload.startDate, "Asia/Jakarta")}`,
      `DTEND;TZID=Asia/Jakarta:${formatZonedIcsDateTime(payload.endDate, "Asia/Jakarta")}`,
    );
  } else {
    lines.push(
      `DTSTART:${formatUtcIcsDateTime(payload.startDate)}`,
      `DTEND:${formatUtcIcsDateTime(payload.endDate)}`,
    );
  }

  lines.push(`SUMMARY:${escapeIcsText(payload.title)}`);

  if (payload.location) {
    lines.push(`LOCATION:${escapeIcsText(payload.location)}`);
  }

  if (payload.description) {
    lines.push(`DESCRIPTION:${escapeIcsText(payload.description)}`);
  }

  lines.push("END:VEVENT", "END:VCALENDAR");

  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}

export function buildEventIcsFilename(
  invitationSlug: string,
  eventTitle: string,
): string {
  const slugify = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);

  const baseSlug = slugify(invitationSlug) || "wedding";
  const eventSlug = slugify(eventTitle) || "event";
  return `${baseSlug}-${eventSlug}.ics`;
}

export function downloadEventIcs(
  payload: CalendarEventPayload,
  filename: string,
): void {
  const icsContent = buildEventIcsContent(payload);
  const blob = new Blob([icsContent], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);

  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }
}

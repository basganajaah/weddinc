import type { AppLocale } from "@/lib/i18n/locale";

/**
 * Contact-first ordering configuration.
 *
 * Weddinc has no in-app checkout or customer accounts. Invitations are arranged
 * personally via WhatsApp with a pre-filled ordering template.
 */

const WHATSAPP_NUMBER_ENV = "NEXT_PUBLIC_WEDDINC_WHATSAPP_NUMBER";
const DEFAULT_WHATSAPP_NUMBER = "6289507130037";

export type OrderExperienceOption =
  | "Scroll Landing"
  | "Scene Experience"
  | "Custom Theme";

export function buildOrderWhatsAppMessage(options?: {
  experience?: OrderExperienceOption;
  themeName?: string;
  locale?: AppLocale;
}): string {
  const locale = options?.locale ?? "id";
  const experience =
    options?.experience ?? "Scroll Landing / Scene Experience";

  if (locale === "en") {
    const themeLine = options?.themeName
      ? `- Preferred theme: ${options.themeName}`
      : "- Preferred theme: [Theme Name / Custom]";

    return [
      "Hello Weddinc, I would like to order a digital wedding invitation.",
      `- Experience type: ${experience}`,
      themeLine,
      "- Couple names: [Groom Name & Bride Name]",
      "- Estimated wedding date: [Wedding Date]",
    ].join("\n");
  }

  const themeLine = options?.themeName
    ? `- Tema yang diminati: ${options.themeName}`
    : "- Tema yang diminati: [Nama Tema / Custom]";

  return [
    "Halo Weddinc, saya ingin memesan undangan pernikahan digital.",
    `- Jenis pengalaman: ${experience}`,
    themeLine,
    "- Nama pasangan: [Nama Mempelai Pria & Mempelai Wanita]",
    "- Perkiraan tanggal acara: [Tanggal Acara]",
  ].join("\n");
}

export const DEFAULT_WHATSAPP_MESSAGE = buildOrderWhatsAppMessage();

export type ContactConfig = {
  whatsappNumber: string | null;
  whatsappUrl: string | null;
};

export function normalizeWhatsAppNumber(
  raw: string | null | undefined,
): string | null {
  if (!raw) {
    return null;
  }

  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  }

  if (digits.length < 8 || digits.length > 15) {
    return null;
  }

  return digits;
}

export function buildWhatsAppUrl(
  number: string,
  message: string = DEFAULT_WHATSAPP_MESSAGE,
): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function getContactConfig(locale: AppLocale = "id"): ContactConfig {
  const whatsappNumber =
    normalizeWhatsAppNumber(process.env[WHATSAPP_NUMBER_ENV]) ??
    DEFAULT_WHATSAPP_NUMBER;

  return {
    whatsappNumber,
    whatsappUrl: buildWhatsAppUrl(
      whatsappNumber,
      buildOrderWhatsAppMessage({ locale }),
    ),
  };
}

/**
 * Contact-first ordering configuration.
 *
 * Weddinc has no in-app checkout or customer accounts. Invitations are arranged
 * personally, so the marketing CTA opens a WhatsApp conversation when the
 * owner's public WhatsApp number is configured.
 *
 * The number is intentionally present in the public client bundle (it is a
 * public contact number). When it is not configured, CTAs fall back to in-page
 * destinations instead of rendering a broken contact link.
 */

const WHATSAPP_NUMBER_ENV = "NEXT_PUBLIC_WEDDINC_WHATSAPP_NUMBER";

export const DEFAULT_WHATSAPP_MESSAGE =
  "Hello Weddinc, I'd like to create a digital wedding invitation.";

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

  const digits = raw.replace(/\D/g, "");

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

export function getContactConfig(): ContactConfig {
  const whatsappNumber = normalizeWhatsAppNumber(
    process.env[WHATSAPP_NUMBER_ENV],
  );

  if (!whatsappNumber) {
    return { whatsappNumber: null, whatsappUrl: null };
  }

  return {
    whatsappNumber,
    whatsappUrl: buildWhatsAppUrl(whatsappNumber),
  };
}

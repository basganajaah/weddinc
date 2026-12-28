import type { InvitationLanguage } from "@/features/invitations/schemas/settings-schema";
import { resolveInvitationLanguage } from "@/features/public-invitations/i18n/invitation-translations";

export type ThemeClosingStatement = {
  eyebrow: string;
  heading: string;
  body: string;
};

/**
 * Theme-specific static closing statements for Weddinc themes.
 * Source-controlled, non-editable by admins, and intentionally non-prayer copy.
 * Eyebrow labels remain static English across languages per design decision.
 */
const CLOSING_STATEMENTS: Readonly<
  Record<
    string,
    Readonly<Record<InvitationLanguage, ThemeClosingStatement>>
  >
> = {
  "modern-minimal": {
    en: {
      eyebrow: "With Gratitude",
      heading: "Thank you for being part of our story",
      body: "Your presence, warmth, and kind wishes mean more to us than words can express. We look forward to celebrating this milestone with you.",
    },
    id: {
      eyebrow: "With Gratitude",
      heading: "Terima kasih telah menjadi bagian dari kisah kami",
      body: "Kehadiran, kehangatan, dan doa tulus Anda sangat berarti bagi kami. Kami menantikan momen istimewa ini untuk dirayakan bersama Anda.",
    },
  },
  "classic-elegance": {
    en: {
      eyebrow: "With Warmest Appreciation",
      heading: "We look forward to celebrating with you",
      body: "It is our sincere honor to share this joyful occasion with the family and friends who have shaped our lives. Thank you for celebrating alongside us.",
    },
    id: {
      eyebrow: "With Warmest Appreciation",
      heading: "Suatu kehormatan dapat merayakan hari ini bersama Anda",
      body: "Merupakan kebahagiaan dan kehormatan besar bagi kami untuk berbagi hari istimewa ini bersama keluarga serta sahabat tercinta. Terima kasih atas kehadiran dan doa restu Anda.",
    },
  },
  "botanical-romance": {
    en: {
      eyebrow: "With Love & Gratitude",
      heading: "Together into a new season",
      body: "Thank you for walking with us in love, laughter, and friendship. Having you share in this chapter makes our celebration truly complete.",
    },
    id: {
      eyebrow: "With Love & Gratitude",
      heading: "Melangkah bersama menuju babak baru",
      body: "Terima kasih telah menemani langkah kami dalam cinta, tawa, dan persahabatan. Kehadiran Anda menjadikan perayaan ini terasa begitu utuh dan bermakna.",
    },
  },
  "terracotta-sunset": {
    en: {
      eyebrow: "Under Mediterranean Light",
      heading: "Thank you for sharing our golden hour",
      body: "Your warmth, laughter, and kind wishes are the best gift as we begin this new chapter together. We are so glad you could be part of our celebration.",
    },
    id: {
      eyebrow: "Under Mediterranean Light",
      heading: "Terima kasih atas kehangatan senja bersama kami",
      body: "Kehadiran, tawa, dan doa Anda menjadi hadiah terindah saat kami memulai babak baru ini. Kami bersyukur dapat merayakannya bersama Anda.",
    },
  },
  "midnight-romance": {
    en: {
      eyebrow: "Beneath the Stars",
      heading: "Our evening would not be complete without you",
      body: "Thank you for sharing this luminous night with us. Your presence and heartfelt wishes mean everything as we step into our life together.",
    },
    id: {
      eyebrow: "Beneath the Stars",
      heading: "Malam ini terasa sempurna bersama Anda",
      body: "Terima kasih telah berbagi malam berkilau ini dengan kami. Kehadiran dan doa tulus Anda sangat berarti saat kami memulai hidup berdua.",
    },
  },
  "watercolor-voyage": {
    en: {
      eyebrow: "Until the Horizon Meets",
      heading: "Thank you for sailing with us",
      body: "Like calm waters carrying us toward a new shore, your presence and warm wishes brighten the beginning of our voyage together. Thank you for sharing in this moment.",
    },
    id: {
      eyebrow: "Until the Horizon Meets",
      heading: "Terima kasih telah berlayar bersama kami",
      body: "Bagaikan air tenang yang membawa kami menuju tepian baru, kehadiran dan doa hangat Anda menerangi awal perjalanan hidup kami berdua. Terima kasih telah berbagi momen indah ini.",
    },
  },
  generic: {
    en: {
      eyebrow: "With Gratitude",
      heading: "Thank you for celebrating with us",
      body: "We are deeply grateful for your presence, love, and warm wishes as we begin this new chapter together.",
    },
    id: {
      eyebrow: "With Gratitude",
      heading: "Terima kasih telah merayakan bersama kami",
      body: "Kami sangat bersyukur atas kehadiran, kasih sayang, serta doa hangat Anda saat kami memulai babak baru ini bersama.",
    },
  },
};

export type ClosingStatementThemeKey =
  | "modern-minimal"
  | "classic-elegance"
  | "botanical-romance"
  | "terracotta-sunset"
  | "midnight-romance"
  | "watercolor-voyage"
  | "generic";

export function getThemeClosingStatement(
  themeKey: string,
  language: InvitationLanguage = "en",
): ThemeClosingStatement {
  const lang = resolveInvitationLanguage(language);
  const entry =
    CLOSING_STATEMENTS[themeKey] ?? CLOSING_STATEMENTS.generic;
  return entry[lang] ?? entry.en;
}

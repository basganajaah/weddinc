import type { AppLocale } from "@/lib/i18n/locale";

export const SITE_NAME = "Weddinc";

export const SITE_URL = "https://weddinc.vercel.app";

export const SITE_TITLE =
  "Weddinc — Undangan Pernikahan Digital dalam Pilihan Tema Kurasi";

export const SITE_DESCRIPTION =
  "Weddinc menghadirkan koleksi undangan pernikahan digital yang elegan — tema berbasis scroll hingga pengalaman scene imersif, lengkap dengan RSVP, ucapan, galeri, musik, dan amplop digital untuk setiap tamu.";

export type NavLink = {
  label: string;
  href: string;
};

export function getSiteCopy(locale: AppLocale) {
  if (locale === "en") {
    return {
      title: "Weddinc — Digital Wedding Invitations in Curated Themes",
      description:
        "Weddinc is a curated collection of elegant digital wedding invitations — scroll-based themes and an immersive scene experience, each with RSVP, wishes, gallery, music and gift details for every guest.",
      skipToContent: "Skip to content",
      login: "Login",
      adminLogin: "Admin Login",
      requestInvitation: "Request an Invitation",
      backToTopAria: "Weddinc — back to top",
      openNavAria: "Open navigation menu",
      closeNavAria: "Close navigation menu",
      languageLabel: "Language",
    };
  }

  return {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    skipToContent: "Langsung ke konten",
    login: "Masuk",
    adminLogin: "Masuk Admin",
    requestInvitation: "Pesan Undangan",
    backToTopAria: "Weddinc — kembali ke atas",
    openNavAria: "Buka menu navigasi",
    closeNavAria: "Tutup menu navigasi",
    languageLabel: "Bahasa",
  };
}

export function getNavLinks(locale: AppLocale): readonly NavLink[] {
  if (locale === "en") {
    return [
      { label: "Home", href: "#top" },
      { label: "Themes", href: "#themes" },
      { label: "Pricing", href: "#guest-experience" },
      { label: "Features", href: "#features" },
      { label: "FAQ", href: "#faq" },
    ];
  }

  return [
    { label: "Beranda", href: "#top" },
    { label: "Tema", href: "#themes" },
    { label: "Harga", href: "#guest-experience" },
    { label: "Fitur", href: "#features" },
    { label: "FAQ", href: "#faq" },
  ];
}

export const NAV_LINKS: readonly NavLink[] = getNavLinks("id");

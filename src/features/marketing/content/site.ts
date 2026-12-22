export const SITE_NAME = "Weddinc";

export const SITE_URL = "https://weddinc.vercel.app";

export const SITE_TITLE = "Weddinc — Elegant Digital Wedding Invitations";

export const SITE_DESCRIPTION =
  "Weddinc creates elegant, personal digital wedding invitations with RSVP, wishes, photo gallery, music and gift details — beautifully presented for every guest, on every screen.";

export type NavLink = {
  label: string;
  href: string;
};

export const NAV_LINKS: readonly NavLink[] = [
  { label: "Home", href: "#top" },
  { label: "Themes", href: "#themes" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "FAQ", href: "#faq" },
];

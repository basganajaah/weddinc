export const SITE_NAME = "Weddinc";

export const SITE_URL = "https://weddinc.vercel.app";

export const SITE_TITLE = "Weddinc — Digital Wedding Invitations in Curated Themes";

export const SITE_DESCRIPTION =
  "Weddinc is a curated collection of elegant digital wedding invitations — scroll-based themes and an immersive scene experience, each with RSVP, wishes, gallery, music and gift details for every guest.";

export type NavLink = {
  label: string;
  href: string;
};

export const NAV_LINKS: readonly NavLink[] = [
  { label: "Home", href: "#top" },
  { label: "Themes", href: "#themes" },
  { label: "Pricing", href: "#guest-experience" },
  { label: "Features", href: "#features" },
  { label: "FAQ", href: "#faq" },
];

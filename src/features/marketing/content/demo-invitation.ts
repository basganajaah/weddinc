import type { MarketingThemeSlug } from "./themes";

/**
 * Stable identifiers for Weddinc's fictional public demo invitations.
 * Shared between the landing page and `scripts/seed-demo-invitation.mjs`
 * so local Supabase and Supabase Cloud always reference the exact same slugs.
 */
export const DEMO_INVITATION_ID = "d0000000-0000-4000-8000-000000000001";
export const DEMO_INVITATION_SLUG = "demo-watercolor-voyage";
export const DEMO_INVITATION_PATH = `/invitation/${DEMO_INVITATION_SLUG}`;
export const DEMO_INVITATION_THEME_SLUG = "watercolor-voyage";

export const DEMO_INVITATION_PATHS: Record<MarketingThemeSlug, string> = {
  "modern-minimal": "/invitation/demo-modern-minimal",
  "classic-elegance": "/invitation/demo-classic-elegance",
  "botanical-romance": "/invitation/demo-botanical-romance",
  "terracotta-sunset": "/invitation/demo-terracotta-sunset",
  "midnight-romance": "/invitation/demo-midnight-romance",
  "watercolor-voyage": "/invitation/demo-watercolor-voyage",
};

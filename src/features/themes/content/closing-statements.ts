export type ThemeClosingStatement = {
  eyebrow: string;
  heading: string;
  body: string;
};

/**
 * Theme-specific static closing statements for Weddinc themes.
 * Source-controlled, non-editable by admins, and intentionally non-prayer copy.
 * Note: Draft copy proposed in Phase 1.F.3 / 1.F.4.B pending owner final sign-off.
 */
const CLOSING_STATEMENTS = {
  "modern-minimal": {
    eyebrow: "With Gratitude",
    heading: "Thank you for being part of our story",
    body: "Your presence, warmth, and kind wishes mean more to us than words can express. We look forward to celebrating this milestone with you.",
  },
  "classic-elegance": {
    eyebrow: "With Warmest Appreciation",
    heading: "We look forward to celebrating with you",
    body: "It is our sincere honor to share this joyful occasion with the family and friends who have shaped our lives. Thank you for celebrating alongside us.",
  },
  "botanical-romance": {
    eyebrow: "With Love & Gratitude",
    heading: "Together into a new season",
    body: "Thank you for walking with us in love, laughter, and friendship. Having you share in this chapter makes our celebration truly complete.",
  },
  "watercolor-voyage": {
    eyebrow: "Until the Horizon Meets",
    heading: "Thank you for sailing with us",
    body: "Like calm waters carrying us toward a new shore, your presence and warm wishes brighten the beginning of our voyage together. Thank you for sharing in this moment.",
  },
  generic: {
    eyebrow: "With Gratitude",
    heading: "Thank you for celebrating with us",
    body: "We are deeply grateful for your presence, love, and warm wishes as we begin this new chapter together.",
  },
} as const satisfies Record<string, ThemeClosingStatement>;

export type ClosingStatementThemeKey = keyof typeof CLOSING_STATEMENTS;

export function getThemeClosingStatement(
  themeKey: ClosingStatementThemeKey,
): ThemeClosingStatement {
  return CLOSING_STATEMENTS[themeKey] ?? CLOSING_STATEMENTS.generic;
}

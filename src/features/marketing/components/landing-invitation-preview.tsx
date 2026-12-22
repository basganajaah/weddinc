import type { CSSProperties } from "react";
import {
  BotanicalSprig,
  ClassicCrest,
  ClassicFiligreeDivider,
  MinimalGeometricFrame,
} from "@/features/public-invitations/components/theme-ornaments";

export type LandingThemeSlug =
  | "modern-minimal"
  | "classic-elegance"
  | "botanical-romance";

type LandingInvitationPreviewProps = {
  theme: LandingThemeSlug;
};

/**
 * Palette values mirror the seeded theme configuration for each free landing
 * theme, so the marketing preview matches the invitation's real look.
 */
const PREVIEW_PALETTES: Record<
  LandingThemeSlug,
  {
    background: string;
    surface: string;
    foreground: string;
    muted: string;
    accent: string;
    border: string;
    headingFont: string;
  }
> = {
  "modern-minimal": {
    background: "#f7f7f5",
    surface: "#ffffff",
    foreground: "#24231f",
    muted: "#69675f",
    accent: "#8a674e",
    border: "#e6e4df",
    headingFont: "var(--font-geist-sans)",
  },
  "classic-elegance": {
    background: "#fbf8f3",
    surface: "#fffdf9",
    foreground: "#342d28",
    muted: "#766b61",
    accent: "#8a5c55",
    border: "#e8ded2",
    headingFont: "var(--font-cormorant)",
  },
  "botanical-romance": {
    background: "#f3f6f0",
    surface: "#fbfcf8",
    foreground: "#2e3d32",
    muted: "#667366",
    accent: "#a46b74",
    border: "#d8e0d4",
    headingFont: "var(--font-cormorant)",
  },
};

/**
 * Compact, non-interactive still life of a free landing theme built with the
 * real palettes, fonts and ornament components. Sample content only — this is
 * a marketing preview, not the live invitation renderer.
 */
export function LandingInvitationPreview({
  theme,
}: LandingInvitationPreviewProps) {
  const palette = PREVIEW_PALETTES[theme];
  const style = {
    "--mk-pv-bg": palette.background,
    "--mk-pv-surface": palette.surface,
    "--mk-pv-ink": palette.foreground,
    "--mk-pv-muted": palette.muted,
    "--mk-pv-accent": palette.accent,
    "--mk-pv-border": palette.border,
    "--mk-pv-heading": palette.headingFont,
    "--invitation-heading-font": palette.headingFont,
  } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      className={`mk-pv mk-pv--${theme}`}
      data-theme-preview
      style={style}
    >
      {theme === "modern-minimal" && (
        <div className="mk-pv-minimal">
          <MinimalGeometricFrame className="mk-pv-minimal-frame" />
          <div className="mk-pv-minimal-copy">
            <p className="mk-pv-eyebrow">The Wedding of</p>
            <p className="mk-pv-minimal-name">Aksa</p>
            <p className="mk-pv-minimal-amp">&amp;</p>
            <p className="mk-pv-minimal-name">Nadira</p>
            <p className="mk-pv-minimal-date">Saturday, 15 May 2027</p>
          </div>
          <span className="mk-pv-button mk-pv-button--minimal">
            Open Invitation
          </span>
        </div>
      )}

      {theme === "classic-elegance" && (
        <div className="mk-pv-classic-wrap">
          <div className="mk-pv-stationery">
            <ClassicCrest
              brideInitial="N"
              className="mk-pv-classic-crest"
              groomInitial="A"
            />
            <p className="mk-pv-classic-script">
              Together with their families
            </p>
            <p className="mk-pv-classic-names">
              Aksa <span>&amp;</span> Nadira
            </p>
            <ClassicFiligreeDivider className="mk-pv-classic-divider" />
            <p className="mk-pv-classic-date">Saturday, 15 May 2027</p>
            <span className="mk-pv-button mk-pv-button--classic">
              Open Invitation
            </span>
          </div>
        </div>
      )}

      {theme === "botanical-romance" && (
        <div className="mk-pv-botanical-wrap">
          <div className="mk-pv-arch">
            <BotanicalSprig className="mk-pv-botanical-sprig" />
            <p className="mk-pv-botanical-names">
              Aksa <span>&amp;</span> Nadira
            </p>
            <p className="mk-pv-botanical-date">Saturday, 15 May 2027</p>
            <span className="mk-pv-button mk-pv-button--botanical">
              Open Invitation
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

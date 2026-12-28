import type { CSSProperties, ComponentType, ReactNode } from "react";
import type {
  PublicGuestContext,
  PublicInvitation,
} from "@/features/public-invitations/schemas/public-invitation-schema";
import type { ThemeRecord } from "../types";

export type InvitationThemeRendererProps = {
  theme: Pick<ThemeRecord, "slug" | "configuration">;
  invitation: PublicInvitation;
  guest: PublicGuestContext | null;
  children: ReactNode;
};

export type InvitationThemeRenderer =
  ComponentType<InvitationThemeRendererProps>;
type InvitationThemeRendererKey =
  | "modern-minimal"
  | "classic-elegance"
  | "botanical-romance"
  | "terracotta-sunset"
  | "midnight-romance"
  | "generic";

type InvitationThemeStyle = CSSProperties & {
  "--invitation-background": string;
  "--invitation-surface": string;
  "--invitation-foreground": string;
  "--invitation-muted": string;
  "--invitation-accent": string;
  "--invitation-border": string;
  "--invitation-color-scheme": "light" | "dark";
  "--invitation-heading-font": string;
  "--invitation-body-font": string;
  "--invitation-text-align": "left" | "center" | "right";
};

function ThemeFrame({
  children,
  renderer,
  alignment,
  theme,
}: InvitationThemeRendererProps & {
  renderer: string;
  alignment: "left" | "center" | "right";
}) {
  const palette = theme.configuration.palette;
  const headingFont =
    theme.configuration.typography?.heading === "sans"
      ? "var(--font-geist-sans)"
      : "var(--font-cormorant)";
  const bodyFont =
    theme.configuration.typography?.body === "serif"
      ? "var(--font-cormorant)"
      : "var(--font-geist-sans)";
  const style: InvitationThemeStyle = {
    "--invitation-background":
      palette?.background ?? "var(--invitation-default-background)",
    "--invitation-surface":
      palette?.surface ?? "var(--invitation-default-surface)",
    "--invitation-foreground":
      palette?.foreground ?? "var(--invitation-default-foreground)",
    "--invitation-muted": palette?.muted ?? "var(--invitation-default-muted)",
    "--invitation-accent":
      palette?.accent ?? "var(--invitation-default-accent)",
    "--invitation-border":
      palette?.border ?? "var(--invitation-default-border)",
    "--invitation-color-scheme": palette?.colorScheme ?? "light",
    "--invitation-heading-font": headingFont,
    "--invitation-body-font": bodyFont,
    "--invitation-text-align": alignment,
  };

  return (
    <div
      className="invitation-theme w-full"
      data-theme-alignment={alignment}
      data-theme-hero={theme.configuration.layout?.hero ?? "default"}
      data-theme-identity={theme.configuration.layout?.identity ?? renderer}
      data-theme-renderer={renderer}
      data-theme-slug={theme.slug}
      style={style}
    >
      {children}
    </div>
  );
}

function ModernMinimalRenderer(props: InvitationThemeRendererProps) {
  return (
    <ThemeFrame
      {...props}
      alignment={props.theme.configuration.layout?.alignment ?? "left"}
      renderer="modern-minimal"
    />
  );
}

function ClassicEleganceRenderer(props: InvitationThemeRendererProps) {
  return (
    <ThemeFrame
      {...props}
      alignment={props.theme.configuration.layout?.alignment ?? "center"}
      renderer="classic-elegance"
    />
  );
}

function BotanicalRomanceRenderer(props: InvitationThemeRendererProps) {
  return (
    <ThemeFrame
      {...props}
      alignment={props.theme.configuration.layout?.alignment ?? "center"}
      renderer="botanical-romance"
    />
  );
}

function TerracottaSunsetRenderer(props: InvitationThemeRendererProps) {
  return (
    <ThemeFrame
      {...props}
      alignment={props.theme.configuration.layout?.alignment ?? "left"}
      renderer="terracotta-sunset"
    />
  );
}

function MidnightRomanceRenderer(props: InvitationThemeRendererProps) {
  return (
    <ThemeFrame
      {...props}
      alignment={props.theme.configuration.layout?.alignment ?? "center"}
      renderer="midnight-romance"
    />
  );
}

function GenericThemeRenderer(props: InvitationThemeRendererProps) {
  const alignment = props.theme.configuration.layout?.alignment ?? "center";

  return (
    <ThemeFrame
      {...props}
      alignment={alignment}
      renderer="generic"
    />
  );
}

const rendererRegistry: Readonly<
  Record<string, Exclude<InvitationThemeRendererKey, "generic">>
> = {
  "modern-minimal": "modern-minimal",
  "classic-elegance": "classic-elegance",
  "botanical-romance": "botanical-romance",
  "terracotta-sunset": "terracotta-sunset",
  "midnight-romance": "midnight-romance",
};

export function resolveInvitationThemeRenderer(
  themeSlug: string,
): InvitationThemeRendererKey {
  return rendererRegistry[themeSlug] ?? "generic";
}

export function InvitationThemeRenderer(
  props: InvitationThemeRendererProps,
) {
  switch (resolveInvitationThemeRenderer(props.theme.slug)) {
    case "modern-minimal":
      return <ModernMinimalRenderer {...props} />;
    case "classic-elegance":
      return <ClassicEleganceRenderer {...props} />;
    case "botanical-romance":
      return <BotanicalRomanceRenderer {...props} />;
    case "terracotta-sunset":
      return <TerracottaSunsetRenderer {...props} />;
    case "midnight-romance":
      return <MidnightRomanceRenderer {...props} />;
    case "generic":
      return <GenericThemeRenderer {...props} />;
  }
}

"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import type { InvitationExperienceMode } from "@/features/themes/engines/types";
import {
  InvitationThemeRenderer,
  resolveInvitationThemeRenderer,
} from "@/features/themes/renderers/registry";
import type { ThemeRecord } from "@/features/themes/types";
import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "../i18n/invitation-translations";
import type {
  PublicGuestContext,
  PublicInvitation,
} from "../schemas/public-invitation-schema";
import {
  InvitationAudioProvider,
  useInvitationAudioController,
} from "./invitation-audio-context";
import { InvitationAudioPlayer } from "./invitation-audio-player";
import { InvitationOpenedProvider } from "./invitation-reveal";
import {
  BotanicalSprig,
  ClassicCrest,
  ClassicFiligreeDivider,
  MidnightCelestialDivider,
  MidnightStarField,
  MinimalEditorialRule,
  TerracottaPaperRule,
  TerracottaSunsetEmblem,
} from "./theme-ornaments";

type PublicInvitationExperienceProps = {
  children: ReactNode;
  invitation: PublicInvitation;
  guest: PublicGuestContext | null;
  theme: Pick<ThemeRecord, "slug" | "configuration">;
  mode?: InvitationExperienceMode;
};

export function PublicInvitationExperience({
  children,
  invitation,
  guest,
  theme,
  mode = "public",
}: PublicInvitationExperienceProps) {
  const isAdminPreview = mode === "admin-preview";
  const [isOpened, setIsOpened] = useState(false);
  const [isCoverMounted, setIsCoverMounted] = useState(true);

  const themeKey = resolveInvitationThemeRenderer(theme.slug);
  const language = resolveInvitationLanguage(invitation.settings?.language);
  const t = getInvitationTranslations(language);
  const audioSrc = invitation.settings?.background_music_url ?? null;
  const {
    audioRef,
    isPlaying,
    hasError: audioError,
    onToggle: handleToggleMusic,
    onStartFromGesture,
    handlePlay,
    handlePause,
    handleEnded,
    handleError,
    contextValue: audioContextValue,
  } = useInvitationAudioController({
    audioSrc,
    allowStartFromGesture: mode === "public",
  });
  const groomName = invitation.couple?.groom_name;
  const brideName = invitation.couple?.bride_name;
  const coupleNames =
    groomName && brideName ? `${groomName} & ${brideName}` : invitation.title;
  const groomInitial = groomName?.trim().charAt(0).toUpperCase() || "G";
  const brideInitial = brideName?.trim().charAt(0).toUpperCase() || "B";

  useEffect(() => {
    if (isOpened || isAdminPreview) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpened, isAdminPreview]);

  useEffect(() => {
    if (!isOpened || !isCoverMounted) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsCoverMounted(false);
    }, 850);

    return () => window.clearTimeout(timer);
  }, [isOpened, isCoverMounted]);

  async function handleOpenInvitation() {
    await onStartFromGesture();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsCoverMounted(false);
    }

    setIsOpened(true);
  }

  const stage = (
    <InvitationAudioProvider value={audioContextValue}>
      <InvitationOpenedProvider isOpened={isOpened}>
        <div
          aria-hidden={!isOpened || undefined}
          className="invitation-experience-stage"
          data-opened={isOpened ? "true" : "false"}
          inert={isOpened ? undefined : true}
        >
          {children}
        </div>
      </InvitationOpenedProvider>
    </InvitationAudioProvider>
  );

  const experienceBody = (
    <>
      {audioSrc && (
        <audio
          ref={audioRef}
          src={audioSrc}
          preload="none"
          loop
          onPlay={handlePlay}
          onPause={handlePause}
          onEnded={handleEnded}
          onError={handleError}
        />
      )}

      {isAdminPreview ? (
        <div className="invitation-preview-scroll">{stage}</div>
      ) : (
        stage
      )}

      {isCoverMounted && (
        <section
          aria-label="Invitation opening"
          className="invitation-cover"
          data-closing={isOpened ? "true" : "false"}
          data-cover-theme={themeKey}
        >
          <div
            aria-hidden="true"
            className="invitation-cover-curtain invitation-cover-curtain--left"
          />
          <div
            aria-hidden="true"
            className="invitation-cover-curtain invitation-cover-curtain--right"
          />
          {themeKey === "modern-minimal" && (
            <div className="invitation-cover-editorial">
              <div className="invitation-cover-editorial-meta">
                <p className="invitation-eyebrow">{invitation.title}</p>
                <span aria-hidden="true" className="invitation-cover-monogram">
                  {groomInitial} / {brideInitial}
                </span>
              </div>

              <div className="invitation-cover-editorial-main">
                <h1 className="invitation-cover-title">
                  {groomName && brideName ? (
                    <>
                      <span>{groomName}</span>
                      <span className="invitation-cover-ampersand">&amp;</span>
                      <span>{brideName}</span>
                    </>
                  ) : (
                    coupleNames
                  )}
                </h1>
                <MinimalEditorialRule className="invitation-cover-minimal-rule" />
                <p className="invitation-cover-subtitle">
                  {t.opening.subtitleModern}
                </p>
              </div>

              <div className="invitation-cover-editorial-footer">
                {guest?.name ? (
                  <p className="invitation-cover-guest">
                    {t.opening.preparedFor} <strong>{guest.name}</strong>
                  </p>
                ) : (
                  <span />
                )}
                <button
                  className="invitation-cover-button invitation-cover-button--editorial"
                  onClick={handleOpenInvitation}
                  type="button"
                >
                  <span>{t.opening.cta}</span>
                  <ArrowRight aria-hidden="true" size={16} />
                </button>
              </div>
            </div>
          )}

          {themeKey === "classic-elegance" && (
            <div className="invitation-cover-stationery">
              <ClassicCrest
                brideInitial={brideInitial}
                className="invitation-cover-crest"
                groomInitial={groomInitial}
              />
              <p className="invitation-eyebrow">{invitation.title}</p>
              <p className="invitation-cover-formal-line">
                {t.opening.togetherWithFamilies}
              </p>
              <h1 className="invitation-cover-title">{coupleNames}</h1>
              <ClassicFiligreeDivider className="invitation-cover-divider" />
              <p className="invitation-cover-subtitle">
                {t.opening.subtitleClassic}
              </p>
              {guest?.name && (
                <p className="invitation-cover-guest">
                  {t.opening.cordiallyInviting} <strong>{guest.name}</strong>
                </p>
              )}
              <button
                className="invitation-cover-button invitation-cover-button--classic"
                onClick={handleOpenInvitation}
                type="button"
              >
                {t.opening.cta}
              </button>
            </div>
          )}

          {themeKey === "botanical-romance" && (
            <div className="invitation-cover-botanical">
              <BotanicalSprig className="invitation-cover-sprig" />
              <p className="invitation-eyebrow">{invitation.title}</p>
              <div className="invitation-cover-body">
                <h1 className="invitation-cover-title">{coupleNames}</h1>
                <p className="invitation-cover-subtitle">
                  {t.opening.subtitleBotanical}
                </p>
              </div>
              {guest?.name && (
                <p className="invitation-cover-guest">
                  {t.opening.dear} {guest.name}
                </p>
              )}
              <button
                className="invitation-cover-button invitation-cover-button--botanical"
                onClick={handleOpenInvitation}
                type="button"
              >
                {t.opening.cta}
              </button>
            </div>
          )}

          {themeKey === "terracotta-sunset" && (
            <div className="invitation-cover-terracotta">
              <div className="invitation-cover-terracotta-top">
                <TerracottaSunsetEmblem className="invitation-cover-terracotta-sprig" />
                <p className="invitation-eyebrow">{invitation.title}</p>
              </div>
              <div className="invitation-cover-terracotta-main">
                <h1 className="invitation-cover-title">{coupleNames}</h1>
                <TerracottaPaperRule className="invitation-cover-terracotta-rule" />
                <p className="invitation-cover-subtitle">
                  {t.opening.subtitleTerracotta}
                </p>
              </div>
              {guest?.name && (
                <p className="invitation-cover-guest">
                  {t.opening.preparedFor} <strong>{guest.name}</strong>
                </p>
              )}
              <button
                className="invitation-cover-button invitation-cover-button--terracotta"
                onClick={handleOpenInvitation}
                type="button"
              >
                <span>{t.opening.cta}</span>
                <ArrowRight aria-hidden="true" size={16} />
              </button>
            </div>
          )}

          {themeKey === "midnight-romance" && (
            <div className="invitation-cover-midnight">
              <MidnightStarField className="invitation-cover-midnight-stars" />
              <MidnightCelestialDivider className="invitation-cover-midnight-divider" />
              <p className="invitation-eyebrow">{invitation.title}</p>
              <h1 className="invitation-cover-title">{coupleNames}</h1>
              <MidnightCelestialDivider className="invitation-cover-midnight-divider invitation-cover-midnight-divider--lower" />
              <p className="invitation-cover-subtitle">
                {t.opening.subtitleMidnight}
              </p>
              {guest?.name && (
                <p className="invitation-cover-guest">
                  {t.opening.cordiallyInviting} <strong>{guest.name}</strong>
                </p>
              )}
              <button
                className="invitation-cover-button invitation-cover-button--midnight"
                onClick={handleOpenInvitation}
                type="button"
              >
                {t.opening.cta}
              </button>
            </div>
          )}

          {themeKey === "generic" && (
            <div className="invitation-cover-inner">
              <p className="invitation-eyebrow">{invitation.title}</p>
              <div className="invitation-cover-body">
                <h1 className="invitation-cover-title">{coupleNames}</h1>
                <p className="invitation-cover-subtitle">
                  {t.opening.subtitleGeneric}
                </p>
              </div>
              {guest?.name && (
                <p className="invitation-cover-guest">
                  {t.opening.dear} {guest.name}
                </p>
              )}
              <button
                className="invitation-cover-button"
                onClick={handleOpenInvitation}
                type="button"
              >
                {t.opening.cta}
              </button>
            </div>
          )}
        </section>
      )}

      {isOpened && audioSrc && (
        <InvitationAudioPlayer
          hasError={audioError}
          isPlaying={isPlaying}
          language={language}
          onToggle={handleToggleMusic}
        />
      )}
    </>
  );

  return (
    <InvitationThemeRenderer
      guest={guest}
      invitation={invitation}
      theme={theme}
    >
      {isAdminPreview ? (
        <div
          aria-label="Contained invitation preview"
          className="invitation-preview-viewport"
          data-experience-mode="admin-preview"
          role="region"
        >
          {experienceBody}
        </div>
      ) : (
        experienceBody
      )}
    </InvitationThemeRenderer>
  );
}

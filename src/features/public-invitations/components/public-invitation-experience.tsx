"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import {
  InvitationThemeRenderer,
  resolveInvitationThemeRenderer,
} from "@/features/themes/renderers/registry";
import type { ThemeRecord } from "@/features/themes/types";
import type {
  PublicGuestContext,
  PublicInvitation,
} from "../schemas/public-invitation-schema";
import { InvitationAudioPlayer } from "./invitation-audio-player";
import { InvitationOpenedProvider } from "./invitation-reveal";
import {
  BotanicalSprig,
  ClassicCrest,
  ClassicFiligreeDivider,
} from "./theme-ornaments";

type PublicInvitationExperienceProps = {
  children: ReactNode;
  invitation: PublicInvitation;
  guest: PublicGuestContext | null;
  theme: Pick<ThemeRecord, "slug" | "configuration">;
};

export function PublicInvitationExperience({
  children,
  invitation,
  guest,
  theme,
}: PublicInvitationExperienceProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isOpened, setIsOpened] = useState(false);
  const [isCoverMounted, setIsCoverMounted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const themeKey = resolveInvitationThemeRenderer(theme.slug);
  const audioSrc = invitation.settings?.background_music_url ?? null;
  const groomName = invitation.couple?.groom_name;
  const brideName = invitation.couple?.bride_name;
  const coupleNames =
    groomName && brideName ? `${groomName} & ${brideName}` : invitation.title;
  const groomInitial = groomName?.trim().charAt(0).toUpperCase() || "G";
  const brideInitial = brideName?.trim().charAt(0).toUpperCase() || "B";

  useEffect(() => {
    if (isOpened) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpened]);

  useEffect(() => {
    if (!isOpened || !isCoverMounted) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setIsCoverMounted(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setIsCoverMounted(false);
    }, 850);

    return () => window.clearTimeout(timer);
  }, [isOpened, isCoverMounted]);

  async function handleOpenInvitation() {
    const audio = audioRef.current;

    if (audio && audioSrc) {
      try {
        setAudioError(false);
        await audio.play();
      } catch {
        setAudioError(true);
      }
    }

    setIsOpened(true);
  }

  async function handleToggleMusic() {
    const audio = audioRef.current;

    if (!audio || !audioSrc) {
      return;
    }

    if (audio.paused) {
      try {
        setAudioError(false);
        await audio.play();
      } catch {
        setAudioError(true);
      }
    } else {
      audio.pause();
    }
  }

  return (
    <InvitationThemeRenderer
      guest={guest}
      invitation={invitation}
      theme={theme}
    >
      {audioSrc && (
        <audio
          ref={audioRef}
          src={audioSrc}
          preload="none"
          loop
          onPlay={() => {
            setIsPlaying(true);
            setAudioError(false);
          }}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onError={() => {
            setIsPlaying(false);
            setAudioError(true);
          }}
        />
      )}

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
                <p className="invitation-cover-subtitle">
                  Together with their families, invite you to celebrate their
                  wedding day.
                </p>
              </div>

              <div className="invitation-cover-editorial-footer">
                {guest?.name ? (
                  <p className="invitation-cover-guest">
                    Prepared for <strong>{guest.name}</strong>
                  </p>
                ) : (
                  <span />
                )}
                <button
                  className="invitation-cover-button invitation-cover-button--editorial"
                  onClick={handleOpenInvitation}
                  type="button"
                >
                  <span>Open Invitation</span>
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
                Together with their families
              </p>
              <h1 className="invitation-cover-title">{coupleNames}</h1>
              <ClassicFiligreeDivider className="invitation-cover-divider" />
              <p className="invitation-cover-subtitle">
                Request the honor of your presence at the celebration of their
                marriage.
              </p>
              {guest?.name && (
                <p className="invitation-cover-guest">
                  Cordially inviting <strong>{guest.name}</strong>
                </p>
              )}
              <button
                className="invitation-cover-button invitation-cover-button--classic"
                onClick={handleOpenInvitation}
                type="button"
              >
                Open Invitation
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
                  Join us in celebrating love, laughter, and the beginning of
                  forever.
                </p>
              </div>
              {guest?.name && (
                <p className="invitation-cover-guest">Dear {guest.name}</p>
              )}
              <button
                className="invitation-cover-button invitation-cover-button--botanical"
                onClick={handleOpenInvitation}
                type="button"
              >
                Open Invitation
              </button>
            </div>
          )}

          {themeKey === "generic" && (
            <div className="invitation-cover-inner">
              <p className="invitation-eyebrow">{invitation.title}</p>
              <div className="invitation-cover-body">
                <h1 className="invitation-cover-title">{coupleNames}</h1>
                <p className="invitation-cover-subtitle">
                  Together with their families, invite you to celebrate their
                  special day.
                </p>
              </div>
              {guest?.name && (
                <p className="invitation-cover-guest">Dear {guest.name}</p>
              )}
              <button
                className="invitation-cover-button"
                onClick={handleOpenInvitation}
                type="button"
              >
                Open Invitation
              </button>
            </div>
          )}
        </section>
      )}

      {isOpened && audioSrc && (
        <InvitationAudioPlayer
          hasError={audioError}
          isPlaying={isPlaying}
          onToggle={handleToggleMusic}
        />
      )}
    </InvitationThemeRenderer>
  );
}

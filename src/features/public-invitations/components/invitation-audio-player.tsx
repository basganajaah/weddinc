"use client";

import { VolumeX } from "lucide-react";
import type { InvitationLanguage } from "@/features/invitations/schemas/settings-schema";
import { getInvitationTranslations } from "../i18n/invitation-translations";

type InvitationAudioPlayerProps = {
  isPlaying: boolean;
  hasError: boolean;
  onToggle: () => void;
  className?: string;
  language?: InvitationLanguage;
};

export function InvitationAudioPlayer({
  isPlaying,
  hasError,
  onToggle,
  className,
  language = "en",
}: InvitationAudioPlayerProps) {
  const t = getInvitationTranslations(language);

  return (
    <div
      className={
        className ? `invitation-audio-dock ${className}` : "invitation-audio-dock"
      }
    >
      {hasError && (
        <span className="invitation-audio-status" role="status">
          {t.music.tapToPlay}
        </span>
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-label={isPlaying ? t.music.pause : t.music.play}
        aria-pressed={isPlaying}
        title={isPlaying ? t.music.pause : t.music.play}
        className="invitation-audio-button"
        data-playing={isPlaying ? "true" : "false"}
      >
        {isPlaying ? (
          <span aria-hidden="true" className="invitation-audio-bars">
            <span />
            <span />
            <span />
          </span>
        ) : (
          <VolumeX aria-hidden="true" size={18} />
        )}
        <span className="invitation-audio-label">
          {isPlaying ? t.music.playingShort : t.music.musicShort}
        </span>
      </button>
    </div>
  );
}

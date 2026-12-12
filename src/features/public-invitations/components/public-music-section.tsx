"use client";

import { Music, Pause, Play } from "lucide-react";
import type { InvitationLanguage } from "@/features/invitations/schemas/settings-schema";
import { getInvitationTranslations } from "../i18n/invitation-translations";
import { useInvitationAudio } from "./invitation-audio-context";

type PublicMusicSectionProps = {
  title: string;
  artist: string;
  lyricExcerpt: string | null;
  language?: InvitationLanguage;
};

export function PublicMusicSection({
  title,
  artist,
  lyricExcerpt,
  language = "en",
}: PublicMusicSectionProps) {
  const { hasAudio, isPlaying, hasError, onToggle } = useInvitationAudio();
  const t = getInvitationTranslations(language);

  return (
    <div className="invitation-music-card">
      <div className="invitation-music-header">
        <span aria-hidden="true" className="invitation-music-icon">
          <Music size={18} />
        </span>
        <div className="invitation-music-meta">
          <p className="invitation-music-title">{title}</p>
          <p className="invitation-music-artist">{artist}</p>
        </div>
      </div>

      {lyricExcerpt && (
        <blockquote className="invitation-music-lyric">
          &ldquo;{lyricExcerpt}&rdquo;
        </blockquote>
      )}

      {hasAudio && (
        <div className="invitation-music-actions">
          <button
            aria-label={
              isPlaying
                ? `${t.music.pause}: ${title} - ${artist}`
                : `${t.music.play}: ${title} - ${artist}`
            }
            aria-pressed={isPlaying}
            className="invitation-music-button"
            data-playing={isPlaying ? "true" : "false"}
            onClick={onToggle}
            type="button"
          >
            {isPlaying ? (
              <Pause aria-hidden="true" size={16} />
            ) : (
              <Play aria-hidden="true" size={16} />
            )}
            <span>{isPlaying ? t.music.pause : t.music.play}</span>
          </button>

          {hasError && (
            <p className="invitation-music-error" role="status">
              {t.music.playbackError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

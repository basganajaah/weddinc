"use client";

import { Music, Pause, Play } from "lucide-react";
import { useInvitationAudio } from "./invitation-audio-context";

type PublicMusicSectionProps = {
  title: string;
  artist: string;
  lyricExcerpt: string | null;
};

export function PublicMusicSection({
  title,
  artist,
  lyricExcerpt,
}: PublicMusicSectionProps) {
  const { hasAudio, isPlaying, hasError, onToggle } = useInvitationAudio();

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
                ? `Pause ${title} by ${artist}`
                : `Play ${title} by ${artist}`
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
            <span>{isPlaying ? "Pause music" : "Play music"}</span>
          </button>

          {hasError && (
            <p className="invitation-music-error" role="status">
              Audio playback could not start. Tap play again to retry.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { VolumeX } from "lucide-react";

type InvitationAudioPlayerProps = {
  isPlaying: boolean;
  hasError: boolean;
  onToggle: () => void;
  className?: string;
};

export function InvitationAudioPlayer({
  isPlaying,
  hasError,
  onToggle,
  className,
}: InvitationAudioPlayerProps) {
  return (
    <div
      className={
        className ? `invitation-audio-dock ${className}` : "invitation-audio-dock"
      }
    >
      {hasError && (
        <span className="invitation-audio-status" role="status">
          Tap to play music
        </span>
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-label={
          isPlaying ? "Pause background music" : "Play background music"
        }
        aria-pressed={isPlaying}
        title={isPlaying ? "Pause music" : "Play music"}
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
          {isPlaying ? "Playing" : "Music"}
        </span>
      </button>
    </div>
  );
}

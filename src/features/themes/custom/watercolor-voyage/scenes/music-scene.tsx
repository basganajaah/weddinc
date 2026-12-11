"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { hasCompleteMusicMetadata } from "@/features/invitations/schemas/settings-schema";
import { useInvitationAudio } from "@/features/public-invitations/components/invitation-audio-context";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import type { SceneComponentProps } from "../../../engines/scene/scene-types";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";
import { SceneBackdrop } from "./scene-backdrop";

function getAsset(key: string) {
  return resolveThemeAsset(watercolorVoyageAssetManifest, key);
}

function TurntablePlaceholder({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div aria-hidden="true" className={styles.turntableStage}>
      <svg
        className={styles.turntableDisc}
        data-playing={isPlaying ? "true" : "false"}
        fill="none"
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="100"
          cy="100"
          fill="#2c3539"
          r="92"
          stroke="#a98653"
          strokeWidth="1.5"
        />
        <circle
          cx="100"
          cy="100"
          r="76"
          stroke="#f8f5ef"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
        <circle
          cx="100"
          cy="100"
          r="60"
          stroke="#f8f5ef"
          strokeOpacity="0.14"
          strokeWidth="1"
        />
        <circle
          cx="100"
          cy="100"
          r="44"
          stroke="#f8f5ef"
          strokeOpacity="0.12"
          strokeWidth="1"
        />
        <circle
          cx="100"
          cy="100"
          fill="#f8f5ef"
          r="28"
          stroke="#a98653"
          strokeWidth="1.5"
        />
        <circle cx="100" cy="100" fill="#a98653" r="4.5" />
        <line
          stroke="#a98653"
          strokeLinecap="round"
          strokeWidth="1.5"
          x1="100"
          x2="100"
          y1="76"
          y2="86"
        />
      </svg>
    </div>
  );
}

export function MusicScene({
  invitation,
  headingId,
  headingRef,
  registerSlot,
}: SceneComponentProps) {
  const { hasAudio, isPlaying, hasError, onToggle } = useInvitationAudio();
  const separator = getAsset("thin-ornamental-separator");
  const wave = getAsset("sea-glass-breaker");

  const settings = invitation.settings;
  const hasMetadata = hasCompleteMusicMetadata(settings);
  const title = settings?.music_title?.trim() ?? "";
  const artist = settings?.music_artist?.trim() ?? "";
  const lyricExcerpt = settings?.music_lyric_excerpt?.trim() || null;

  return (
    <div className={styles.scene}>
      <SceneBackdrop mistPosition="bottom" tone="serene" withMist />

      {wave && (
        <Image
          alt=""
          aria-hidden="true"
          className={styles.musicWaveAccent}
          height={wave.entry.height}
          src={wave.url}
          unoptimized
          width={wave.entry.width}
        />
      )}

      <div className={`${styles.content} ${styles.contentNarrow}`}>
        <div className={styles.card}>
          <p className={styles.eyebrow} ref={registerSlot("eyebrow")}>
            Our Song
          </p>

          <h2
            className={styles.heading}
            id={headingId}
            ref={(el) => {
              headingRef(el);
              registerSlot("title")(el);
            }}
            tabIndex={-1}
          >
            Wedding Soundtrack
          </h2>

          {separator && (
            <div
              aria-hidden="true"
              className={styles.separatorWrap}
              ref={registerSlot("divider")}
            >
              <Image
                alt=""
                className={styles.separatorImage}
                height={separator.entry.height}
                src={separator.url}
                unoptimized
                width={separator.entry.width}
              />
            </div>
          )}

          {!hasMetadata ? (
            <p className={styles.subheading}>
              Background music details are not available for this invitation.
            </p>
          ) : (
            <div className={styles.musicLayout} ref={registerSlot("player")}>
              <TurntablePlaceholder isPlaying={hasAudio && isPlaying} />

              <div className={styles.musicMeta}>
                <h3 className={styles.musicTitle}>{title}</h3>
                <p className={styles.musicArtist}>{artist}</p>

                {lyricExcerpt && (
                  <blockquote className={styles.musicLyric}>
                    &ldquo;{lyricExcerpt}&rdquo;
                  </blockquote>
                )}

                {hasAudio && (
                  <div className={styles.musicControls}>
                    <button
                      aria-label={
                        isPlaying
                          ? `Pause ${title} by ${artist}`
                          : `Play ${title} by ${artist}`
                      }
                      aria-pressed={isPlaying}
                      className={`${styles.musicToggleButton} ${isPlaying ? styles.musicToggleButtonPlaying : ""}`}
                      data-playing={isPlaying ? "true" : "false"}
                      onClick={onToggle}
                      type="button"
                    >
                      {isPlaying ? (
                        <Pause aria-hidden="true" size={16} />
                      ) : (
                        <Play aria-hidden="true" size={16} />
                      )}
                      <span>{isPlaying ? "Pause Music" : "Play Music"}</span>
                    </button>

                    {hasError && (
                      <p className={styles.musicError} role="status">
                        Audio playback could not start. Tap play again to retry.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { hasCompleteMusicMetadata } from "@/features/invitations/schemas/settings-schema";
import { useInvitationAudio } from "@/features/public-invitations/components/invitation-audio-context";
import {
  getInvitationTranslations,
  resolveInvitationLanguage,
} from "@/features/public-invitations/i18n/invitation-translations";
import { resolveThemeAsset } from "../../../assets/asset-loader";
import type { SceneComponentProps } from "../../../engines/scene/scene-types";
import { watercolorVoyageAssetManifest } from "../assets-manifest";
import styles from "../watercolor-voyage.module.css";
import { WatercolorCardCorners } from "./card-corners";
import { SceneBackdrop } from "./scene-backdrop";

function getAsset(key: string) {
  return resolveThemeAsset(watercolorVoyageAssetManifest, key);
}

/**
 * Geometric SVG turntable disc — owner-approved Phase 1 visual design for
 * Watercolor Voyage MusicScene (no replacement raster artwork required).
 */
function TurntableDisc({ isPlaying }: { isPlaying: boolean }) {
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
  const wave = getAsset("sea-glass-breaker");

  const settings = invitation.settings;
  const language = resolveInvitationLanguage(settings?.language);
  const t = getInvitationTranslations(language);
  const hasMetadata = hasCompleteMusicMetadata(settings);
  const title = settings?.music_title?.trim() ?? "";
  const artist = settings?.music_artist?.trim() ?? "";
  const lyricExcerpt = settings?.music_lyric_excerpt?.trim() || null;

  return (
    <div className={styles.scene}>
      <SceneBackdrop tone="serene" />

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
        <div className={`${styles.card} ${styles.cardDecorated}`}>
          <WatercolorCardCorners />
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
            {t.music.heading}
          </h2>

          <div
            aria-hidden="true"
            className={styles.separatorWrap}
            ref={registerSlot("divider")}
          >
            <span className={styles.separatorLine} />
          </div>

          {!hasMetadata ? (
            <p className={styles.subheading}>{t.music.unavailable}</p>
          ) : (
            <div className={styles.musicLayout} ref={registerSlot("player")}>
              <TurntableDisc isPlaying={hasAudio && isPlaying} />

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
                          ? `${t.music.pause}: ${title} - ${artist}`
                          : `${t.music.play}: ${title} - ${artist}`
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
                      <span>{isPlaying ? t.music.pause : t.music.play}</span>
                    </button>

                    {hasError && (
                      <p className={styles.musicError} role="status">
                        {t.music.playbackError}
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

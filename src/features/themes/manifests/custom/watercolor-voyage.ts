import { sceneThemeManifestSchema } from "../../schemas/theme-schema";
import type { SceneThemeManifest } from "../../types";

/**
 * Watercolor Voyage scene theme manifest.
 *
 * Registers the eleven-scene sequence (`cover`, `opening-prayer`, `couple`,
 * `events`, `music`, `rsvp`, `gallery`, `wishes`, `gift`, `venue`,
 * `closing-prayer`).
 *
 * Enabled for local environment verification (`status: "ready"`). Remote
 * production activation remains gated on licensing clearance and deferred
 * remote migrations.
 */
export const watercolorVoyageManifest: SceneThemeManifest =
  sceneThemeManifestSchema.parse({
    slug: "watercolor-voyage",
    tier: "custom",
    engine: "scene",
    displayName: "Watercolor Voyage",
    manifestVersion: 1,
    status: "ready",
    assetsBasePath: "/themes/watercolor-voyage",
    reducedMotion: "crossfade",
    navigation: {
      wheel: true,
      swipe: true,
      keys: true,
      buttons: true,
      lockMs: 500,
    },
    transitions: {
      "cloud-curtain": {
        effect: "cloud-curtain",
        params: { durationMs: 760, easing: "cubic-smooth" },
      },
    },
    scenes: [
      {
        id: "cover",
        label: "Opening",
        component: "wv-opening",
        enter: {
          effect: "cloud-curtain",
          params: { durationMs: 760, easing: "cubic-smooth" },
        },
        sequence: [
          {
            target: "eyebrow",
            effect: "fade",
            delayMs: 0,
            durationMs: 420,
            easing: "ease-out",
          },
          {
            target: "title",
            effect: "rise",
            delayMs: 100,
            durationMs: 520,
            easing: "cubic-smooth",
          },
          {
            target: "envelope",
            effect: "rise",
            delayMs: 200,
            durationMs: 520,
            easing: "cubic-smooth",
          },
          {
            target: "cta",
            effect: "fade",
            delayMs: 320,
            durationMs: 420,
            easing: "ease-out",
          },
        ],
        assets: [
          "alpine-lake-desktop",
          "alpine-lake-portrait",
          "closed-ivory-envelope",
          "open-cream-envelope",
          "champagne-wax-seal",
          "silk-envelope-ribbon",
          "swallow-turning",
          "valley-mist",
        ],
      },
      {
        id: "opening-prayer",
        label: "Quran Verse",
        component: "wv-quran-verse",
        enter: {
          effect: "cloud-curtain",
          params: { durationMs: 760, easing: "cubic-smooth" },
        },
        sequence: [
          {
            target: "title",
            effect: "rise",
            delayMs: 360,
            durationMs: 460,
            easing: "cubic-smooth",
          },
          {
            target: "arabic",
            effect: "fade",
            delayMs: 480,
            durationMs: 520,
            easing: "ease-out",
          },
          {
            target: "translation",
            effect: "fade",
            delayMs: 580,
            durationMs: 480,
            easing: "ease-out",
          },
        ],
        assets: [
          "valley-mist",
          "thin-ornamental-separator",
          "voyage-flourish",
          "swallow-turning",
        ],
      },
      {
        id: "couple",
        label: "The Couple",
        component: "wv-couple",
        enter: {
          effect: "cloud-curtain",
          params: { durationMs: 760, easing: "cubic-smooth" },
        },
        sequence: [
          {
            target: "title",
            effect: "rise",
            delayMs: 360,
            durationMs: 460,
            easing: "cubic-smooth",
          },
          {
            target: "cards",
            effect: "rise",
            delayMs: 480,
            durationMs: 520,
            easing: "cubic-smooth",
          },
        ],
        assets: [
          "valley-mist",
          "ivory-roses-upper-left",
          "rosebuds-lower-right",
          "butterfly-pearl",
          "thin-ornamental-separator",
        ],
      },
      {
        id: "events",
        label: "Wedding Date",
        component: "wv-events",
        requires: "events",
        enter: {
          effect: "cloud-curtain",
          params: { durationMs: 760, easing: "cubic-smooth" },
        },
        sequence: [
          {
            target: "title",
            effect: "rise",
            delayMs: 360,
            durationMs: 460,
            easing: "cubic-smooth",
          },
          {
            target: "events",
            effect: "rise",
            delayMs: 480,
            durationMs: 500,
            easing: "cubic-smooth",
          },
          {
            target: "countdown",
            effect: "fade",
            delayMs: 580,
            durationMs: 480,
            easing: "ease-out",
          },
        ],
        assets: [
          "alpine-lake-desktop",
          "alpine-lake-portrait",
          "watercolor-clock-ornament",
          "ivory-roses-upper-left",
          "rosebuds-lower-right",
          "thin-ornamental-separator",
        ],
      },
      {
        id: "music",
        label: "Music",
        component: "wv-music",
        requires: "music",
        enter: {
          effect: "cloud-curtain",
          params: { durationMs: 760, easing: "cubic-smooth" },
        },
        sequence: [
          {
            target: "title",
            effect: "rise",
            delayMs: 360,
            durationMs: 460,
            easing: "cubic-smooth",
          },
          {
            target: "player",
            effect: "fade",
            delayMs: 480,
            durationMs: 500,
            easing: "ease-out",
          },
        ],
        assets: ["valley-mist", "thin-ornamental-separator"],
      },
      {
        id: "rsvp",
        label: "RSVP",
        component: "wv-rsvp",
        requires: "rsvp",
        enter: {
          effect: "cloud-curtain",
          params: { durationMs: 760, easing: "cubic-smooth" },
        },
        sequence: [
          {
            target: "title",
            effect: "rise",
            delayMs: 360,
            durationMs: 460,
            easing: "cubic-smooth",
          },
          {
            target: "form",
            effect: "fade",
            delayMs: 480,
            durationMs: 480,
            easing: "ease-out",
          },
        ],
        assets: [
          "valley-mist",
          "thin-ornamental-separator",
          "voyage-flourish",
          "swallow-turning",
        ],
      },
      {
        id: "gallery",
        label: "Gallery",
        component: "wv-gallery",
        requires: "gallery",
        enter: {
          effect: "cloud-curtain",
          params: { durationMs: 740, easing: "cubic-smooth" },
        },
        sequence: [
          {
            target: "title",
            effect: "rise",
            delayMs: 360,
            durationMs: 460,
            easing: "cubic-smooth",
          },
          {
            target: "gallery",
            effect: "fade",
            delayMs: 480,
            durationMs: 480,
            easing: "ease-out",
          },
        ],
        assets: ["valley-mist", "thin-ornamental-separator"],
      },
      {
        id: "wishes",
        label: "Wishes",
        component: "wv-wishes",
        requires: "wishes",
        enter: {
          effect: "cloud-curtain",
          params: { durationMs: 760, easing: "cubic-smooth" },
        },
        sequence: [
          {
            target: "title",
            effect: "rise",
            delayMs: 360,
            durationMs: 460,
            easing: "cubic-smooth",
          },
          {
            target: "wishes",
            effect: "fade",
            delayMs: 480,
            durationMs: 480,
            easing: "ease-out",
          },
        ],
        assets: [
          "valley-mist",
          "thin-ornamental-separator",
          "butterfly-pearl",
        ],
      },
      {
        id: "gift",
        label: "Wedding Gift",
        component: "wv-gift",
        requires: "gift",
        enter: {
          effect: "cloud-curtain",
          params: { durationMs: 760, easing: "cubic-smooth" },
        },
        sequence: [
          {
            target: "title",
            effect: "rise",
            delayMs: 360,
            durationMs: 460,
            easing: "cubic-smooth",
          },
          {
            target: "details",
            effect: "fade",
            delayMs: 480,
            durationMs: 480,
            easing: "ease-out",
          },
        ],
        assets: [
          "valley-mist",
          "thin-ornamental-separator",
          "open-cream-envelope",
          "meadow-posy",
        ],
      },
      {
        id: "venue",
        label: "Wedding Venue",
        component: "wv-venue",
        requires: "venue",
        enter: {
          effect: "cloud-curtain",
          params: { durationMs: 760, easing: "cubic-smooth" },
        },
        sequence: [
          {
            target: "title",
            effect: "rise",
            delayMs: 360,
            durationMs: 460,
            easing: "cubic-smooth",
          },
          {
            target: "venue",
            effect: "rise",
            delayMs: 480,
            durationMs: 500,
            easing: "cubic-smooth",
          },
        ],
        assets: [
          "valley-mist",
          "swallow-turning",
          "ivory-roses-upper-left",
          "rosebuds-lower-right",
          "thin-ornamental-separator",
        ],
      },
      {
        id: "closing-prayer",
        label: "Closing",
        component: "wv-closing",
        enter: {
          effect: "cloud-curtain",
          params: { durationMs: 820, easing: "cubic-smooth" },
        },
        sequence: [
          {
            target: "voyage",
            effect: "fade",
            delayMs: 360,
            durationMs: 520,
            easing: "ease-out",
          },
          {
            target: "title",
            effect: "rise",
            delayMs: 460,
            durationMs: 480,
            easing: "cubic-smooth",
          },
          {
            target: "body",
            effect: "fade",
            delayMs: 560,
            durationMs: 460,
            easing: "ease-out",
          },
          {
            target: "signoff",
            effect: "fade",
            delayMs: 640,
            durationMs: 440,
            easing: "ease-out",
          },
        ],
        assets: [
          "sea-glass-breaker",
          "the-lake-crossing",
          "swallow-turning",
          "voyage-flourish",
          "thin-ornamental-separator",
        ],
      },
    ],
  });

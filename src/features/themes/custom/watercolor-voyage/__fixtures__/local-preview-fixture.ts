import type { GiftCardPreset } from "@/features/invitations/schemas/settings-schema";
import {
  publicInvitationViewSchema,
  type PublicGuestContext,
  type PublicInvitation,
} from "@/features/public-invitations/schemas/public-invitation-schema";

export type LocalPreviewFixtureVariant = "complete" | "minimal";

const DEFAULT_LOCAL_ORIGIN = "http://localhost:3000";

export const watercolorVoyagePreviewGuest: PublicGuestContext = {
  name: "Raka Pratama",
  rsvp: null,
};

/**
 * Builds a complete, schema-validated `PublicInvitation` fixture for local
 * development verification of all ten Watercolor Voyage scenes.
 *
 * Uses existing local static theme artwork for gallery/couple media URLs and
 * the dev-only synthesized WAV endpoint for browser-playable audio testing.
 */
export function buildWatercolorVoyageCompleteFixture(
  origin: string = DEFAULT_LOCAL_ORIGIN,
  cardPreset: GiftCardPreset = "blue",
): PublicInvitation {
  const parsed = publicInvitationViewSchema.parse({
    invitation: {
      title: "The Wedding of Andi & Salsa",
      slug: "dev-watercolor-voyage-complete",
      published_at: "2026-12-01T00:00:00.000Z",
      couple: {
        groom_name: "Andi Pratama",
        bride_name: "Salsa Kirana",
        groom_father_name: "Budi Pratama",
        groom_mother_name: "Siti Rahma",
        bride_father_name: "Hendra Wijaya",
        bride_mother_name: "Dewi Lestari",
        groom_description:
          "First son of the Pratama family, finding calm in quiet mornings and open waters.",
        bride_description:
          "Youngest daughter of the Wijaya family, drawn to soft colors, books, and mountain air.",
        groom_social_url: "https://instagram.com/andipratama",
        bride_social_url: "https://instagram.com/salsakirana",
        groom_photo_url: `${origin}/themes/watercolor-voyage/voyage/the-lake-crossing.webp`,
        bride_photo_url: `${origin}/themes/watercolor-voyage/florals/meadow-posy.webp`,
      },
      events: [
        {
          id: "33333333-3333-4333-8333-333333333331",
          title: "Akad Nikah",
          event_type: "ceremony",
          start_at: "2027-06-20T02:00:00.000Z",
          end_at: "2027-06-20T04:00:00.000Z",
          venue_name: "Lakeside Glass Pavilion",
          address: "Jl. Danau Indah No. 12, Lembang, Bandung Barat",
          maps_url: "https://maps.google.com/?q=-6.8119,107.6177",
        },
        {
          id: "33333333-3333-4333-8333-333333333332",
          title: "Wedding Reception",
          event_type: "reception",
          start_at: "2027-06-20T05:00:00.000Z",
          end_at: "2027-06-20T08:00:00.000Z",
          venue_name: "Pine Valley Terrace",
          address: "Jl. Raya Maribaya No. 88, Lembang, Bandung Barat",
          maps_url: "https://maps.google.com/?q=-6.8261,107.6562",
        },
      ],
      theme: {
        name: "Watercolor Voyage",
        slug: "watercolor-voyage",
        description: "Local development preview fixture for Watercolor Voyage.",
        thumbnail_path: null,
        configuration: {},
      },
      settings: {
        show_countdown: true,
        show_gallery: true,
        show_rsvp: true,
        show_wishes: true,
        show_gift: true,
        background_music_url: `${origin}/dev/watercolor-voyage-preview/audio`,
        music_title: "First Light Over Alpine Lake",
        music_artist: "Voyage Quartet",
        music_lyric_excerpt:
          "Across calm waters we sail into morning, hand in hand toward a quiet shore.",
        configuration: {
          gift: {
            bank_name: "Bank Central Asia (BCA)",
            account_holder: "Andi Pratama",
            account_number: "1234567890123456",
            note: "Your presence and warm wishes are our greatest gift. Should you wish to share a token of love, you may use the account details below.",
            card_preset: cardPreset,
          },
        },
      },
      media: [
        {
          url: `${origin}/themes/watercolor-voyage/backgrounds/alpine-lake-first-light.webp`,
          desktopUrl: `${origin}/themes/watercolor-voyage/backgrounds/alpine-lake-first-light.webp`,
          file_type: "image/webp",
          file_size: "201758",
          created_at: "2026-12-01T00:00:00.000Z",
        },
        {
          url: `${origin}/themes/watercolor-voyage/backgrounds/alpine-lake-first-light-portrait.webp`,
          desktopUrl: `${origin}/themes/watercolor-voyage/backgrounds/alpine-lake-first-light.webp`,
          file_type: "image/webp",
          file_size: "120676",
          created_at: "2026-12-01T00:01:00.000Z",
        },
        {
          url: `${origin}/themes/watercolor-voyage/voyage/the-lake-crossing.webp`,
          desktopUrl: null,
          file_type: "image/webp",
          file_size: "47220",
          created_at: "2026-12-01T00:02:00.000Z",
        },
      ],
      wishes: [
        {
          sender_name: "Nadia Putri",
          message:
            "Wishing you both a lifetime of peace, warmth, and joyful journeys together.",
          created_at: "2026-12-05T10:00:00.000Z",
        },
        {
          sender_name: "Dimas Arya",
          message:
            "May your new chapter be filled with kindness and unforgettable moments.",
          created_at: "2026-12-06T14:30:00.000Z",
        },
      ],
    },
    guest: watercolorVoyagePreviewGuest,
  });

  return parsed.invitation;
}

/**
 * Builds a minimal, schema-validated `PublicInvitation` fixture to verify
 * conditional scene filtering and graceful fallbacks (4 structural scenes only:
 * cover, opening-prayer, couple, closing-prayer).
 */
export function buildWatercolorVoyageMinimalFixture(): PublicInvitation {
  const parsed = publicInvitationViewSchema.parse({
    invitation: {
      title: "The Wedding of Andi & Salsa",
      slug: "dev-watercolor-voyage-minimal",
      published_at: null,
      couple: {
        groom_name: "Andi Pratama",
        bride_name: "Salsa Kirana",
        groom_father_name: null,
        groom_mother_name: null,
        bride_father_name: null,
        bride_mother_name: null,
        groom_description: null,
        bride_description: null,
        groom_social_url: null,
        bride_social_url: null,
        groom_photo_url: null,
        bride_photo_url: null,
      },
      events: [],
      theme: {
        name: "Watercolor Voyage",
        slug: "watercolor-voyage",
        description: "Minimal local development preview fixture.",
        thumbnail_path: null,
        configuration: {},
      },
      settings: {
        show_countdown: false,
        show_gallery: false,
        show_rsvp: false,
        show_wishes: false,
        // Intentionally enabled with incomplete gift data to verify filtering
        show_gift: true,
        background_music_url: null,
        music_title: null,
        music_artist: null,
        music_lyric_excerpt: null,
        configuration: {
          gift: {
            bank_name: "BCA",
            account_holder: "",
            account_number: "",
            note: "",
          },
        },
      },
      media: [],
      wishes: [],
    },
    guest: null,
  });

  return parsed.invitation;
}

export const watercolorVoyageCompleteFixture: PublicInvitation =
  buildWatercolorVoyageCompleteFixture();

export const watercolorVoyageMinimalFixture: PublicInvitation =
  buildWatercolorVoyageMinimalFixture();

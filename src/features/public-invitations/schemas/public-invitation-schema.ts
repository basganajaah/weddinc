import { z } from "zod";
import { EVENT_TYPES } from "@/features/events/types";
import { safeInvitationLanguageSchema } from "@/features/invitations/schemas/settings-schema";
import { RSVP_STATUSES } from "@/features/rsvps/types";
import { themeConfigurationSchema } from "@/features/themes/schemas/theme-schema";

const publicWebUrlSchema = z
  .string()
  .url()
  .refine((value) => /^https?:\/\//i.test(value));

const publicAudioStoragePathSchema = z
  .string()
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp3|wav|ogg)$/i,
  );

const publicCoupleSchema = z.object({
  groom_name: z.string(),
  bride_name: z.string(),
  groom_father_name: z.string().nullable().default(null),
  groom_mother_name: z.string().nullable().default(null),
  bride_father_name: z.string().nullable().default(null),
  bride_mother_name: z.string().nullable().default(null),
  groom_description: z.string().nullable(),
  bride_description: z.string().nullable(),
  groom_social_url: z.string().nullable(),
  bride_social_url: z.string().nullable(),
  groom_photo_path: z.string().nullable().default(null),
  bride_photo_path: z.string().nullable().default(null),
});

const publicCoupleViewSchema = publicCoupleSchema
  .omit({ groom_photo_path: true, bride_photo_path: true })
  .extend({
    groom_photo_url: publicWebUrlSchema.nullable().default(null),
    bride_photo_url: publicWebUrlSchema.nullable().default(null),
  });

const publicEventSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  event_type: z.enum(EVENT_TYPES),
  start_at: z.string(),
  end_at: z.string().nullable(),
  venue_name: z.string(),
  address: z.string(),
  maps_url: publicWebUrlSchema.nullable(),
});

const publicThemeSchema = z.object({
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  thumbnail_path: z.string().nullable(),
  configuration: themeConfigurationSchema,
});

const publicSettingsSchema = z.object({
  language: safeInvitationLanguageSchema,
  show_countdown: z.boolean(),
  show_gallery: z.boolean(),
  show_rsvp: z.boolean(),
  show_wishes: z.boolean(),
  show_gift: z.boolean(),
  background_music_url: publicAudioStoragePathSchema.nullable(),
  music_title: z.string().nullable().default(null),
  music_artist: z.string().nullable().default(null),
  music_lyric_excerpt: z.string().nullable().default(null),
  configuration: z.record(z.string(), z.unknown()),
});

const publicRsvpSchema = z.object({
  attendance_status: z.enum(RSVP_STATUSES),
  guest_count: z.number().int().nonnegative(),
});

const publicWishSchema = z.object({
  sender_name: z.string(),
  message: z.string(),
  created_at: z.string(),
});

const publicInvitationViewSettingsSchema = z.object({
  language: safeInvitationLanguageSchema,
  show_countdown: z.boolean(),
  show_gallery: z.boolean(),
  show_rsvp: z.boolean(),
  show_wishes: z.boolean(),
  show_gift: z.boolean(),
  background_music_url: publicWebUrlSchema.nullable(),
  music_title: z.string().nullable().default(null),
  music_artist: z.string().nullable().default(null),
  music_lyric_excerpt: z.string().nullable().default(null),
  configuration: z.record(z.string(), z.unknown()),
});

const publicMediaRecordSchema = z.object({
  file_name: z.string(),
  file_path: z.string(),
  desktop_file_path: z.string().nullable().optional(),
  file_type: z.string(),
  file_size: z.string(),
  created_at: z.string(),
});

const publicInvitationDetailsSchema = z.object({
  title: z.string(),
  slug: z.string(),
  published_at: z.string().nullable(),
  couple: publicCoupleSchema.nullable(),
  events: z.array(publicEventSchema),
  theme: publicThemeSchema.nullable(),
  settings: publicSettingsSchema.nullable(),
  wishes: z.array(publicWishSchema),
});

export const publicInvitationPayloadSchema = z.object({
  invitation: publicInvitationDetailsSchema.extend({
    media: z.array(publicMediaRecordSchema),
  }),
  guest: z
    .object({
      name: z.string(),
      rsvp: publicRsvpSchema.nullable(),
    })
    .nullable(),
});

export const publicInvitationViewSchema = z.object({
  invitation: publicInvitationDetailsSchema.extend({
    couple: publicCoupleViewSchema.nullable(),
    settings: publicInvitationViewSettingsSchema.nullable(),
    media: z.array(
      z.object({
        url: publicWebUrlSchema,
        desktopUrl: publicWebUrlSchema.nullable(),
        file_type: z.string(),
        file_size: z.string(),
        created_at: z.string(),
      }),
    ),
  }),
  guest: z
    .object({
      name: z.string(),
      rsvp: publicRsvpSchema.nullable(),
    })
    .nullable(),
});

export type PublicInvitation = z.infer<
  typeof publicInvitationViewSchema
>["invitation"];

export type PublicInvitationMedia = PublicInvitation["media"][number];

export type PublicGuestContext = NonNullable<
  z.infer<typeof publicInvitationPayloadSchema>["guest"]
>;

export type PublicInvitationWish = z.infer<typeof publicWishSchema>;

export type PublicInvitationLookupResult =
  | {
      status: "found";
      invitation: PublicInvitation;
      guest: PublicGuestContext | null;
    }
  | { status: "not-found" }
  | { status: "error" };

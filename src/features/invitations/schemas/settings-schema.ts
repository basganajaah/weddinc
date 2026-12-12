import { z } from "zod";

export const MAX_MUSIC_TITLE_LENGTH = 120;
export const MAX_MUSIC_ARTIST_LENGTH = 120;
export const MAX_MUSIC_LYRIC_EXCERPT_LENGTH = 100;

export const invitationSettingsConfigurationSchema = z.record(
  z.string(),
  z.unknown(),
);

export const INVITATION_LANGUAGES = ["en", "id"] as const;

export type InvitationLanguage = (typeof INVITATION_LANGUAGES)[number];

export const invitationLanguageSchema = z
  .enum(INVITATION_LANGUAGES)
  .default("en");
export const safeInvitationLanguageSchema = z
  .enum(INVITATION_LANGUAGES)
  .catch("en");

export const GIFT_CARD_PRESETS = [
  "blue",
  "black",
  "green",
  "yellow",
  "gray",
] as const;

export type GiftCardPreset = (typeof GIFT_CARD_PRESETS)[number];

export const giftCardPresetSchema = z.enum(GIFT_CARD_PRESETS).default("blue");
export const safeGiftCardPresetSchema = z.enum(GIFT_CARD_PRESETS).catch("blue");

export const defaultInvitationGiftInformation = {
  bank_name: "",
  account_holder: "",
  account_number: "",
  note: "",
  card_preset: "blue" as GiftCardPreset,
};

export const invitationGiftInformationSchema = z.object({
  bank_name: z.string().trim().max(100).default(""),
  account_holder: z.string().trim().max(120).default(""),
  account_number: z.string().trim().max(64).default(""),
  note: z.string().trim().max(500).default(""),
  card_preset: safeGiftCardPresetSchema,
});

export const audioStoragePathSchema = z
  .string()
  .trim()
  .refine((value) => {
    const [invitationId, fileName, ...extra] = value.split("/");

    return (
      extra.length === 0 &&
      z.string().uuid().safeParse(invitationId).success &&
      /^[0-9a-f-]{36}\.(mp3|wav|ogg)$/i.test(fileName ?? "")
    );
  }, "Choose a valid uploaded audio file.");

const musicInputText = (maxLength: number, message: string) =>
  z.preprocess(
    (value) => (value == null ? "" : value),
    z.string().trim().max(maxLength, message),
  );

export const invitationMusicMetadataSchema = z
  .object({
    background_music_url: z.union([z.null(), audioStoragePathSchema]),
    music_title: z.string().trim().max(MAX_MUSIC_TITLE_LENGTH).nullable(),
    music_artist: z.string().trim().max(MAX_MUSIC_ARTIST_LENGTH).nullable(),
    music_lyric_excerpt: z
      .string()
      .trim()
      .max(MAX_MUSIC_LYRIC_EXCERPT_LENGTH)
      .nullable(),
  })
  .superRefine((values, context) => {
    if (!values.background_music_url) {
      return;
    }

    if (!values.music_title) {
      context.addIssue({
        code: "custom",
        path: ["music_title"],
        message: "Song title is required when background music is uploaded.",
      });
    }

    if (!values.music_artist) {
      context.addIssue({
        code: "custom",
        path: ["music_artist"],
        message: "Artist name is required when background music is uploaded.",
      });
    }
  })
  .transform((values) => {
    if (!values.background_music_url) {
      return {
        background_music_url: null,
        music_title: null,
        music_artist: null,
        music_lyric_excerpt: null,
      };
    }

    return {
      background_music_url: values.background_music_url,
      music_title: values.music_title || null,
      music_artist: values.music_artist || null,
      music_lyric_excerpt: values.music_lyric_excerpt || null,
    };
  });

export function hasCompleteMusicMetadata(
  settings: {
    background_music_url: string | null;
    music_title: string | null;
    music_artist: string | null;
  } | null,
): boolean {
  return Boolean(
    settings?.background_music_url &&
      settings.music_title?.trim() &&
      settings.music_artist?.trim(),
  );
}

export const invitationSettingsFormSchema = z
  .object({
    language: z.preprocess(
      (value) => (value == null || value === "" ? "en" : value),
      invitationLanguageSchema,
    ),
    show_countdown: z.boolean(),
    show_gallery: z.boolean(),
    show_rsvp: z.boolean(),
    show_wishes: z.boolean(),
    show_gift: z.boolean(),
    background_music_url: z.preprocess(
      (value) => (value == null ? "" : value),
      z
        .union([z.literal(""), audioStoragePathSchema])
        .transform((value) => value || null),
    ),
    music_title: musicInputText(
      MAX_MUSIC_TITLE_LENGTH,
      `Use ${MAX_MUSIC_TITLE_LENGTH} characters or fewer.`,
    ),
    music_artist: musicInputText(
      MAX_MUSIC_ARTIST_LENGTH,
      `Use ${MAX_MUSIC_ARTIST_LENGTH} characters or fewer.`,
    ),
    music_lyric_excerpt: musicInputText(
      MAX_MUSIC_LYRIC_EXCERPT_LENGTH,
      `Use ${MAX_MUSIC_LYRIC_EXCERPT_LENGTH} characters or fewer.`,
    ),
    gift_bank_name: z.string().trim().max(100, "Use 100 characters or fewer."),
    gift_account_holder: z
      .string()
      .trim()
      .max(120, "Use 120 characters or fewer.")
      .refine(
        (value) => value === "" || /^[\p{L}\s.'-]+$/u.test(value),
        "Use letters and valid name characters only.",
      ),
    gift_account_number: z
      .string()
      .trim()
      .max(64, "Use 64 characters or fewer.")
      .refine(
        (value) => value === "" || /^\d+$/.test(value),
        "Account number must contain digits only.",
      ),
    gift_note: z.string().trim().max(500, "Use 500 characters or fewer."),
    gift_card_preset: z.preprocess(
      (value) => (value == null || value === "" ? "blue" : value),
      giftCardPresetSchema,
    ),
  })
  .superRefine((values, context) => {
    if (values.background_music_url) {
      if (!values.music_title) {
        context.addIssue({
          code: "custom",
          path: ["music_title"],
          message: "Song title is required when background music is uploaded.",
        });
      }

      if (!values.music_artist) {
        context.addIssue({
          code: "custom",
          path: ["music_artist"],
          message: "Artist name is required when background music is uploaded.",
        });
      }
    }

    const bankFields = [
      ["gift_bank_name", values.gift_bank_name],
      ["gift_account_holder", values.gift_account_holder],
      ["gift_account_number", values.gift_account_number],
    ] as const;
    const hasBankDetails = bankFields.some(([, value]) => value.length > 0);

    if (hasBankDetails) {
      for (const [field, value] of bankFields) {
        if (!value) {
          context.addIssue({
            code: "custom",
            path: [field],
            message: "Complete all bank transfer details.",
          });
        }
      }
    }
  })
  .transform((values) => ({
    language: values.language,
    show_countdown: values.show_countdown,
    show_gallery: values.show_gallery,
    show_rsvp: values.show_rsvp,
    show_wishes: values.show_wishes,
    show_gift: values.show_gift,
    background_music_url: values.background_music_url,
    music_title: values.background_music_url ? values.music_title || null : null,
    music_artist: values.background_music_url
      ? values.music_artist || null
      : null,
    music_lyric_excerpt: values.background_music_url
      ? values.music_lyric_excerpt || null
      : null,
    giftInformation: {
      bank_name: values.gift_bank_name,
      account_holder: values.gift_account_holder,
      account_number: values.gift_account_number,
      note: values.gift_note,
      card_preset: values.gift_card_preset,
    },
  }));

export const invitationSettingsRecordSchema = z.object({
  language: safeInvitationLanguageSchema,
  show_countdown: z.boolean(),
  show_gallery: z.boolean(),
  show_rsvp: z.boolean(),
  show_wishes: z.boolean(),
  show_gift: z.boolean(),
  background_music_url: z.string().nullable(),
  music_title: z.string().nullable().default(null),
  music_artist: z.string().nullable().default(null),
  music_lyric_excerpt: z.string().nullable().default(null),
  configuration: invitationSettingsConfigurationSchema,
});

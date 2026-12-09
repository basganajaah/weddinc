import { z } from "zod";

export const invitationSettingsConfigurationSchema = z.record(
  z.string(),
  z.unknown(),
);

export const defaultInvitationGiftInformation = {
  bank_name: "",
  account_holder: "",
  account_number: "",
  note: "",
};

export const invitationGiftInformationSchema = z.object({
  bank_name: z.string().trim().max(100).default(""),
  account_holder: z.string().trim().max(120).default(""),
  account_number: z.string().trim().max(64).default(""),
  note: z.string().trim().max(500).default(""),
});

const audioStoragePathSchema = z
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

export const invitationSettingsFormSchema = z
  .object({
    show_countdown: z.boolean(),
    show_gallery: z.boolean(),
    show_rsvp: z.boolean(),
    show_wishes: z.boolean(),
    show_gift: z.boolean(),
    background_music_url: z
      .union([z.literal(""), audioStoragePathSchema])
      .transform((value) => value || null),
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
  })
  .superRefine((values, context) => {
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
    show_countdown: values.show_countdown,
    show_gallery: values.show_gallery,
    show_rsvp: values.show_rsvp,
    show_wishes: values.show_wishes,
    show_gift: values.show_gift,
    background_music_url: values.background_music_url,
    giftInformation: {
      bank_name: values.gift_bank_name,
      account_holder: values.gift_account_holder,
      account_number: values.gift_account_number,
      note: values.gift_note,
    },
  }));

export const invitationSettingsRecordSchema = z.object({
  show_countdown: z.boolean(),
  show_gallery: z.boolean(),
  show_rsvp: z.boolean(),
  show_wishes: z.boolean(),
  show_gift: z.boolean(),
  background_music_url: z.string().nullable(),
  configuration: invitationSettingsConfigurationSchema,
});

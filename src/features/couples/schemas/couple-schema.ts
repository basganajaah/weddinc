import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .transform((value) => value || null);

const optionalWebUrl = z
  .union([
    z.literal(""),
    z
      .string()
      .trim()
      .url("Enter a valid URL.")
      .refine((value) => /^https?:\/\//i.test(value), {
        message: "Use an HTTP or HTTPS URL.",
      }),
  ])
  .transform((value) => value || null);

export const coupleFormSchema = z.object({
  groom_name: z.string().trim().min(1, "Groom name is required."),
  bride_name: z.string().trim().min(1, "Bride name is required."),
  groom_description: optionalText,
  bride_description: optionalText,
  groom_social_url: optionalWebUrl,
  bride_social_url: optionalWebUrl,
});

export const coupleRecordSchema = z.object({
  groom_name: z.string().trim().min(1),
  bride_name: z.string().trim().min(1),
  groom_description: z.string().nullable(),
  bride_description: z.string().nullable(),
  groom_social_url: z.string().nullable(),
  bride_social_url: z.string().nullable(),
});

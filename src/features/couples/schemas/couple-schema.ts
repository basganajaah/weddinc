import { z } from "zod";

const optionalText = z.preprocess(
  (value) => (value == null ? "" : value),
  z
    .string()
    .trim()
    .transform((value) => value || null),
);

const optionalParentName = z.preprocess(
  (value) => (value == null ? "" : value),
  z
    .string()
    .trim()
    .max(120, "Use 120 characters or fewer.")
    .transform((value) => value || null),
);

const optionalWebUrl = z.preprocess(
  (value) => (value == null ? "" : value),
  z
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
    .transform((value) => value || null),
);

const optionalPhotoPath = z.preprocess(
  (value) => (value == null ? "" : value),
  z
    .union([
      z.literal(""),
      z
        .string()
        .trim()
        .regex(
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/couple\/(groom|bride)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i,
          "Use a valid uploaded profile photo.",
        ),
    ])
    .transform((value) => value || null),
);

export const coupleFormSchema = z.object({
  groom_name: z.string().trim().min(1, "Groom name is required."),
  bride_name: z.string().trim().min(1, "Bride name is required."),
  groom_father_name: optionalParentName,
  groom_mother_name: optionalParentName,
  bride_father_name: optionalParentName,
  bride_mother_name: optionalParentName,
  groom_description: optionalText,
  bride_description: optionalText,
  groom_social_url: optionalWebUrl,
  bride_social_url: optionalWebUrl,
  groom_photo_path: optionalPhotoPath,
  bride_photo_path: optionalPhotoPath,
});

export const coupleRecordSchema = z.object({
  groom_name: z.string().trim().min(1),
  bride_name: z.string().trim().min(1),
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

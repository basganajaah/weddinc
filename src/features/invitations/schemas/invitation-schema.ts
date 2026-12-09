import { z } from "zod";

export const invitationFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required.")
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and single hyphens.",
    ),
  theme_id: z.union([z.literal(""), z.string().uuid()]),
});

export const invitationIdSchema = z.string().uuid();

import { z } from "zod";
import { WISH_MODERATION_STATUSES } from "../types";

export const publicWishSchema = z.object({
  senderName: z
    .string()
    .trim()
    .min(1, "Your name is required.")
    .max(100, "Your name must be 100 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(1, "Please write a wish.")
    .max(2000, "Your wish must be 2,000 characters or fewer."),
});

export const wishModerationStatusSchema = z.enum(WISH_MODERATION_STATUSES);

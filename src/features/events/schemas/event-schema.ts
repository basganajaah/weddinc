import { z } from "zod";
import { EVENT_TYPES } from "../types";

const webUrlSchema = z
  .string()
  .trim()
  .url("Enter a valid URL.")
  .refine((value) => /^https?:\/\//i.test(value), {
    message: "Use an HTTP or HTTPS URL.",
  });

export const eventFormSchema = z
  .object({
    title: z.string().trim().min(1, "Event title is required."),
    event_type: z.enum(EVENT_TYPES),
    start_at: z.iso.datetime(),
    end_at: z.union([z.literal(""), z.iso.datetime()]),
    venue_name: z.string().trim().min(1, "Venue name is required."),
    address: z.string().trim().min(1, "Address is required."),
    maps_url: z.union([z.literal(""), webUrlSchema]),
  })
  .superRefine((event, context) => {
    if (
      event.end_at &&
      new Date(event.end_at).getTime() <= new Date(event.start_at).getTime()
    ) {
      context.addIssue({
        code: "custom",
        path: ["end_at"],
        message: "End date and time must be after the start.",
      });
    }
  });

export const eventIdSchema = z.string().uuid();

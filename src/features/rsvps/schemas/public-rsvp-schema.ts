import { z } from "zod";
import { RSVP_STATUSES } from "../types";

const guestCountSchema = z
  .string()
  .regex(/^\d+$/, "Enter a whole number.")
  .transform(Number)
  .pipe(
    z
      .number()
      .int()
      .min(0, "Guest count cannot be negative.")
      .max(2147483647, "Guest count is too large."),
  );

export const publicRsvpSchema = z
  .object({
    attendanceStatus: z.enum(RSVP_STATUSES),
    guestCount: guestCountSchema,
  })
  .superRefine(({ attendanceStatus, guestCount }, context) => {
    if (attendanceStatus === "attending" && guestCount < 1) {
      context.addIssue({
        code: "custom",
        message: "Enter at least one attendee.",
        path: ["guestCount"],
      });
    }

    if (attendanceStatus === "not_attending" && guestCount !== 0) {
      context.addIssue({
        code: "custom",
        message: "Guest count must be zero when not attending.",
        path: ["guestCount"],
      });
    }
  });

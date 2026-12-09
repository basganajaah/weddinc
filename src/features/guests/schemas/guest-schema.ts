import { z } from "zod";

const phoneNumberSchema = z.string().trim().transform((value, context) => {
  const compact = value.replace(/[\s().-]/g, "");

  if (compact.length === 0) {
    return null;
  }

  if (
    !/^(?:08[1-9][0-9]{6,10}|628[1-9][0-9]{6,10}|\+628[1-9][0-9]{6,10})$/.test(
      compact,
    )
  ) {
    context.addIssue({
      code: "custom",
      message: "Enter a valid Indonesian mobile number, such as 081234567890.",
    });
    return z.NEVER;
  }

  if (compact.startsWith("08")) {
    return `62${compact.slice(1)}`;
  }

  return compact.startsWith("+") ? compact.slice(1) : compact;
});

export const guestFormSchema = z.object({
  name: z.string().trim().min(1, "Guest name is required."),
  category: z.string().trim(),
  phoneNumber: phoneNumberSchema,
});

export const guestIdSchema = z.string().uuid();
export const guestDistributionStatusSchema = z.enum(["pending", "sent"]);

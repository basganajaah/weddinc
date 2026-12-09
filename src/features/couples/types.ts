import type { z } from "zod";
import type { coupleFormSchema, coupleRecordSchema } from "./schemas/couple-schema";

export type CoupleFormValues = z.infer<typeof coupleFormSchema>;
export type CoupleRecord = z.infer<typeof coupleRecordSchema>;

export type CoupleFormField = keyof CoupleFormValues;

export type CoupleActionState = {
  status: "idle" | "error";
  message: string | null;
  fieldErrors?: Partial<Record<CoupleFormField, string>>;
};

export type CoupleFormAction = (
  previousState: CoupleActionState,
  formData: FormData,
) => Promise<CoupleActionState>;

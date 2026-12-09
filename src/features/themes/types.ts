import type { z } from "zod";
import type {
  themeConfigurationSchema,
  themeRecordSchema,
} from "./schemas/theme-schema";

export type ThemeConfiguration = z.infer<typeof themeConfigurationSchema>;
export type ThemeRecord = z.infer<typeof themeRecordSchema>;

export type ThemeOptionsResult =
  | { status: "success"; themes: ThemeRecord[] }
  | { status: "error" };

export type ActiveThemeCheck =
  | { status: "active" }
  | { status: "unavailable" }
  | { status: "error" };

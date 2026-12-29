export type AppLocale = "id" | "en";

export const DEFAULT_LOCALE: AppLocale = "id";
export const LOCALE_COOKIE_NAME = "weddinc_locale";

export function resolveAppLocale(
  value: string | null | undefined,
): AppLocale {
  return value === "en" ? "en" : "id";
}

"use server";

import { cookies } from "next/headers";
import {
  LOCALE_COOKIE_NAME,
  resolveAppLocale,
  type AppLocale,
} from "./locale";

export async function setAppLocaleAction(nextLocale: AppLocale) {
  const locale = resolveAppLocale(nextLocale);
  const cookieStore = await cookies();

  cookieStore.set(LOCALE_COOKIE_NAME, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    httpOnly: false,
  });

  return { locale };
}

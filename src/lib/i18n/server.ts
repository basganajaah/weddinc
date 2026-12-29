import { cookies } from "next/headers";
import {
  LOCALE_COOKIE_NAME,
  resolveAppLocale,
  type AppLocale,
} from "./locale";

export async function getServerLocale(): Promise<AppLocale> {
  const cookieStore = await cookies();
  return resolveAppLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
}

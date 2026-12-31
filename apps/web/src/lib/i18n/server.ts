import { cookies, headers } from "next/headers";
import { isLocale, LOCALE_COOKIE, type Locale } from "./config";

/** The saved choice, else the browser's language, else Indonesian. */
export async function requestLocale(): Promise<Locale> {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  const preferred = (await headers()).get("accept-language")?.slice(0, 2).toLowerCase();
  return preferred === "en" ? "en" : "id";
}

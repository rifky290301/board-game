"use client";

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";
import { LOCALE_COOKIE, type Locale } from "./config";
import { en } from "./en";
import { id, type Dictionary } from "./id";

const dictionaries: Record<Locale, Dictionary> = { id, en };

const I18nContext = createContext<{
  t: Dictionary;
  locale: Locale;
  setLocale: (locale: Locale) => void;
} | null>(null);

export function I18nProvider({ initial, children }: { initial: Locale; children: ReactNode }) {
  const [locale, setState] = useState(initial);
  const setLocale = useCallback((next: Locale) => {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
    setState(next);
  }, []);
  const value = useMemo(
    () => ({ t: dictionaries[locale], locale, setLocale }),
    [locale, setLocale],
  );
  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n() {
  const value = use(I18nContext);
  if (!value) throw new Error("useI18n needs an I18nProvider");
  return value;
}

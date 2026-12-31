"use client";

import { useI18n } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

const NAMES = { id: "Bahasa Indonesia", en: "English" } as const;

export function LanguageToggle() {
  const { t, locale, setLocale } = useI18n();
  return (
    <div role="group" aria-label={t.language} className="flex text-sm font-bold">
      {LOCALES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={NAMES[code]}
          aria-pressed={locale === code}
          onClick={() => setLocale(code)}
          className={cn(
            "h-10 min-w-9 rounded-lg px-1.5 uppercase outline-none focus-visible:ring-3 focus-visible:ring-ring",
            locale === code
              ? "underline decoration-2 underline-offset-4"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {code}
        </button>
      ))}
    </div>
  );
}

"use client";

import { useLocale } from "@/lib/locale-context";
import { LOCALES } from "@/lib/i18n/locales";

interface LanguageSwitcherProps {
  className?: string;
}

/** Compact KM / EN toggle. Reads and writes the locale context, so tapping it
 *  re-renders every component that consumes `t.*`. */
export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { locale, setLocale } = useLocale();

  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex overflow-hidden rounded-pill border border-line-strong ${className ?? ""}`}
    >
      {LOCALES.map((code) => {
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={active}
            className={`px-2.5 py-1 text-xs font-semibold transition-colors ${
              active
                ? "bg-brand-dark text-white"
                : "bg-surface text-ink-soft hover:bg-surface-muted"
            }`}
          >
            {code === "km" ? "ខ្មែរ" : "EN"}
          </button>
        );
      })}
    </div>
  );
}

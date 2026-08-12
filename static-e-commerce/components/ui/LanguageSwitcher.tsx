"use client";

import { useLocale } from "@/lib/locale-context";
import { LOCALES } from "@/lib/i18n/locales";

interface LanguageSwitcherProps {
  className?: string;
}

/**
 * Toggle switch for KM / EN language.
 *
 * Visual: a pill-shaped sliding toggle with the active language highlighted
 * and a smooth knob animation. Reads and writes the locale context, so
 * tapping it re-renders every component that consumes `t.*`.
 */
export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { locale, setLocale } = useLocale();
  const activeIndex = LOCALES.indexOf(locale);

  return (
    <div
      role="group"
      aria-label="Language"
      className={`relative inline-flex h-9 shrink-0 items-center rounded-full bg-surface-muted p-0.5 ${className ?? ""}`}
    >
      {/* Sliding knob — positioned absolutely and translated based on active locale */}
      <div
        aria-hidden="true"
        className="absolute top-0.5 h-8 w-[calc(50%-2px)] rounded-full bg-brand-dark shadow-sm transition-transform duration-300 ease-out"
        style={{ transform: `translateX(${activeIndex * 100}%)` }}
      />

      {LOCALES.map((code, i) => {
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={active}
            className={`relative z-10 inline-flex h-8 w-12 items-center justify-center gap-1 rounded-full text-xs font-semibold transition-colors duration-200 ${
              active
                ? "text-white"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            {code === "km" ? (
              <span className="flex items-center gap-1">
                <span aria-hidden="true" className="text-[10px]">🇰🇭</span>
                ខ្មែរ
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <span aria-hidden="true" className="text-[10px]">🇬🇧</span>
                EN
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

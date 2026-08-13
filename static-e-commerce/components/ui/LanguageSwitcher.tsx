"use client";

import Image from "next/image";
import { useLocale } from "@/lib/locale-context";

interface LanguageSwitcherProps {
  className?: string;
}

/**
 * Shows the active language flag. Tapping it toggles between KM and EN.
 */
export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { locale, setLocale } = useLocale();

  const isKm = locale === "km";
  const flagSrc = isKm ? "/flags/khmer-flag.png" : "/flags/england-flag.png";
  const flagAlt = isKm ? "Khmer" : "English";

  return (
    <button
      type="button"
      onClick={() => setLocale(isKm ? "en" : "km")}
      aria-label={`Switch to ${isKm ? "English" : "Khmer"}`}
      aria-pressed={isKm}
      className={`group relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md ${className ?? ""}`}
    >
      <Image
        src={flagSrc}
        alt={flagAlt}
        width={36}
        height={26}
        className="rounded-md transition-all duration-300 ease-out group-hover:scale-110"
      />
    </button>
  );
}

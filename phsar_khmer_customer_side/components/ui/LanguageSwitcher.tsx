"use client";

import Image from "next/image";
import { cn } from "@/lib/cn";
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
      className={cn(
        "group relative inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-surface-muted active:bg-line",
        className,
      )}
    >
      <Image
        src={flagSrc}
        alt={flagAlt}
        width={30}
        height={20}
        className="h-5 w-auto rounded-sm object-contain shadow-xs transition-transform duration-200 ease-out group-hover:scale-110 group-active:scale-95"
      />
    </button>
  );
}

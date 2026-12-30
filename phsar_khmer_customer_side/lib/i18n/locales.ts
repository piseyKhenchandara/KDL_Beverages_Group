export type Locale = "km" | "en";

/** A value held per-locale. Use `Localized<string>` for simple fields, or
 *  `Localized<{ label: value }>` for structured ones. */
export type Localized<T = string> = Record<Locale, T>;

/** The active locale is the single source of truth for which dictionary the UI
 *  renders. Components read it from `useLocale()` — never from a prop, so a
 *  switch anywhere re-renders everything that consumes strings. */
export const LOCALES: readonly Locale[] = ["km", "en"] as const;
export const DEFAULT_LOCALE: Locale = "km";

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "km" || value === "en";
}

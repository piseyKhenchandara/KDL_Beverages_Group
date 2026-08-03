/**
 * Money formatting. Prices are stored as integer cents to avoid float drift,
 * and rendered as USD with Western digits per the project brief.
 */

/** Format integer cents as `$1.50`. Negative values render as `-$1.50`. */
export function formatUsd(cents: number): string {
  if (!Number.isFinite(cents)) return "$0.00";
  const rounded = Math.round(cents);
  const sign = rounded < 0 ? "-" : "";
  const abs = Math.abs(rounded);
  const dollars = Math.floor(abs / 100);
  const remainder = abs % 100;
  const grouped = dollars.toLocaleString("en-US");
  return `${sign}$${grouped}.${String(remainder).padStart(2, "0")}`;
}

/** Percentage saved, rounded to a whole number. Returns null when not on sale. */
export function discountPercent(
  priceCents: number,
  originalPriceCents?: number,
): number | null {
  if (!originalPriceCents || originalPriceCents <= priceCents) return null;
  return Math.round(((originalPriceCents - priceCents) / originalPriceCents) * 100);
}

/** Rating rendered with one decimal, e.g. `4.8`. */
export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

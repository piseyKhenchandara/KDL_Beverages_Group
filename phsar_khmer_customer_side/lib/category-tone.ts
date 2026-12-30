import type { Category } from "@/lib/types";

/**
 * Background tint per category tone. Shared by the drawer rows and the home
 * category circles so a category looks the same everywhere.
 */
export const categoryToneBg: Record<Category["tone"], string> = {
  mint: "bg-mint",
  orange: "bg-promo-orange/15",
  blue: "bg-promo-blue/15",
  meat: "bg-meat/10",
  star: "bg-star/25",
  brand: "bg-brand/15",
};

/**
 * Label text color per category tone. Gives each grid card a distinct accent
 * instead of defaulting to black.
 */
export const categoryToneLabel: Record<Category["tone"], string> = {
  mint: "text-brand-dark",
  orange: "text-promo-orange-deep",
  blue: "text-promo-blue-deep",
  meat: "text-meat-deep",
  star: "text-ink",
  brand: "text-brand-deep",
};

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

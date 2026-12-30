import type { Locale, Localized } from "@/lib/i18n/locales";

export type { Locale } from "@/lib/i18n/locales";

/** Domain types for the mock catalogue. Nothing here talks to a server.
 *
 *  Catalogue-facing text (product names, descriptions, category names, province
 *  labels) is held per-locale via `Localized<T> = { km: T, en: T }`. UI chrome
 *  lives in lib/i18n and is not duplicated here. */

export type CategorySlug =
  | "leafy-greens"
  | "root-vegetables"
  | "fruits"
  | "pre-cut-packaged"
  | "herbs";

export interface Category {
  slug: CategorySlug;
  /** Localized display name. */
  name: Localized;
  /** Path to the local image used for the circle icon. */
  icon: string;
  /** Accent token name used for the circle background. */
  tone: "mint" | "orange" | "blue" | "meat" | "star" | "brand";
}

/** A selectable unit/size for a product, e.g. 500g vs 1kg. */
export interface ProductVariant {
  id: string;
  /** Localized label, e.g. "1 kg". */
  label: Localized;
  /** Absolute price in cents for this variant. */
  priceCents: number;
  /** Optional pre-discount price in cents. */
  originalPriceCents?: number;
}

export interface Product {
  id: string;
  slug: string;
  /** Localized product name. */
  name: Localized;
  category: CategorySlug;
  /** Localized unit label shown under the title, e.g. "kg". */
  unit: Localized<string>;
  priceCents: number;
  /** Present only when the product is discounted. */
  originalPriceCents?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isNew: boolean;
  /** Higher sorts first under the "popular" sort. */
  popularity: number;
  /** Newer products sort first under the "newest" sort. */
  addedAt: string;
  /** Local image paths; first entry is the card image (shared across locales). */
  images: string[];
  /** Localized marketing description. */
  description: Localized;
  /** Localized nutrition facts, label/value pairs. */
  nutrition: { label: Localized<string>; value: Localized<string> }[];
  variants: ProductVariant[];
}

export interface Banner {
  id: string;
  /** Localized eyebrow label (resolved at fetch time). */
  label: string;
  /** Localized headline (resolved at fetch time). */
  title: string;
  cta: string;
  href: string;
  tone: "orange" | "blue";
  image: string;
}

export interface CartLine {
  productId: string;
  variantId: string;
  quantity: number;
}

export type SortKey = "popular" | "priceAsc" | "priceDesc" | "newest" | "rating";

/** Convenience: pick the active locale out of a Localized value. */
export function loc<T>(value: Localized<T>, locale: Locale): T {
  return value[locale];
}

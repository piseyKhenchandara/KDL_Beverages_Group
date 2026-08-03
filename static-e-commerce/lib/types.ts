/** Domain types for the mock catalogue. Nothing here talks to a server. */

export type CategorySlug =
  | "vegetables"
  | "fruits"
  | "meat"
  | "dairy"
  | "drinks"
  | "grocery";

export interface Category {
  slug: CategorySlug;
  /** Khmer display name. */
  name: string;
  /** Path to the local SVG placeholder used for the circle icon. */
  icon: string;
  /** Accent token name used for the circle background. */
  tone: "mint" | "orange" | "blue" | "meat" | "star" | "brand";
}

/** A selectable unit/size for a product, e.g. 500g vs 1kg. */
export interface ProductVariant {
  id: string;
  /** Khmer label, e.g. "១ គីឡូក្រាម". */
  label: string;
  /** Absolute price in cents for this variant. */
  priceCents: number;
  /** Optional pre-discount price in cents. */
  originalPriceCents?: number;
}

export interface Product {
  id: string;
  slug: string;
  /** Khmer product name. */
  name: string;
  category: CategorySlug;
  /** Khmer unit label shown under the title, e.g. "គីឡូក្រាម". */
  unit: string;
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
  /** Local SVG placeholder paths; first entry is the card image. */
  images: string[];
  /** Khmer marketing description. */
  description: string;
  /** Khmer nutrition facts, label/value pairs. */
  nutrition: { label: string; value: string }[];
  variants: ProductVariant[];
}

export interface Banner {
  id: string;
  /** Khmer eyebrow label. */
  label: string;
  /** Khmer headline. */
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

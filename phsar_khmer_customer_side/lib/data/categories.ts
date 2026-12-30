import type { Category, Locale } from "@/lib/types";

/**
 * The five shop categories, in the order they appear in the circle rail.
 * Mapped to the new asset folders under public/icons and public/products.
 */
export const categories: Category[] = [
  {
    slug: "leafy-greens",
    name: { km: "បន្លែស្លឹកបៃតង", en: "Leafy Greens" },
    icon: "/icons/leafy-greens_icon.png",
    tone: "mint",
  },
  {
    slug: "root-vegetables",
    name: { km: "បន្លែឫស", en: "Root Vegetables" },
    icon: "/icons/root-vegetables.png",
    tone: "brand",
  },
  {
    slug: "fruits",
    name: { km: "ផ្លែឈើ", en: "Fruits" },
    icon: "/icons/fruit_icon.png",
    tone: "orange",
  },
  {
    slug: "pre-cut-packaged",
    name: { km: "អាហារកាត់ និងវេចខ្ចប់រួច", en: "Pre-cut & Packaged" },
    icon: "/icons/pre-cut-packaged.png",
    tone: "meat",
  },
  {
    slug: "herbs",
    name: { km: "បន្លែឱសថ និងស្លឹកគ្រឿងទេស", en: "Herbs & Spices" },
    icon: "/icons/herbs-spices.png",
    tone: "star",
  },
];

export const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));

/** Khmer display name for a category slug. */
export function categoryName(slug: string, locale: Locale = "km"): string {
  const name = categoryBySlug.get(slug as Category["slug"])?.name;
  return name ? name[locale] ?? name.km : slug;
}

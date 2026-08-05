import type { Category } from "@/lib/types";

/**
 * The five shop categories, in the order they appear in the circle rail.
 * Mapped to the new asset folders under lib/data/icons and lib/data/products.
 */
export const categories: Category[] = [
  {
    slug: "leafy-greens",
    name: "បន្លែស្លឹកបៃតង",
    icon: "/icons/leafy-greens_icon.png",
    tone: "mint",
  },
  {
    slug: "root-vegetables",
    name: "បន្លែឫស",
    icon: "/icons/root-vegetables.png",
    tone: "brand",
  },
  {
    slug: "fruits",
    name: "ផ្លែឈើ",
    icon: "/icons/fruit_icon.png",
    tone: "orange",
  },
  {
    slug: "pre-cut-packaged",
    name: "សាច់កាត់ចំណឹកហាង",
    icon: "/icons/pre-cut-packaged.png",
    tone: "meat",
  },
  {
    slug: "herbs",
    name: "រម្អិនផ្សំ",
    icon: "/icons/herbs-spices.png",
    tone: "star",
  },
];

export const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));

/** Khmer display name for a category slug. */
export function categoryName(slug: string): string {
  return categoryBySlug.get(slug as Category["slug"])?.name ?? slug;
}

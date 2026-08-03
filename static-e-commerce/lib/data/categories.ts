import type { Category } from "@/lib/types";

/** The six shop categories, in the order they appear in the circle rail. */
export const categories: Category[] = [
  {
    slug: "vegetables",
    name: "បន្លែស្រស់",
    icon: "/placeholders/cat-vegetables.svg",
    tone: "mint",
  },
  {
    slug: "fruits",
    name: "ផ្លែឈើ",
    icon: "/placeholders/cat-fruits.svg",
    tone: "orange",
  },
  {
    slug: "meat",
    name: "សាច់",
    icon: "/placeholders/cat-meat.svg",
    tone: "meat",
  },
  {
    slug: "dairy",
    name: "ទឹកដោះគោ",
    icon: "/placeholders/cat-dairy.svg",
    tone: "blue",
  },
  {
    slug: "drinks",
    name: "ភេសជ្ជៈ",
    icon: "/placeholders/cat-drinks.svg",
    tone: "star",
  },
  {
    slug: "grocery",
    name: "គ្រឿងទេស",
    icon: "/placeholders/cat-grocery.svg",
    tone: "brand",
  },
];

export const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));

/** Khmer display name for a category slug. */
export function categoryName(slug: string): string {
  return categoryBySlug.get(slug as Category["slug"])?.name ?? slug;
}

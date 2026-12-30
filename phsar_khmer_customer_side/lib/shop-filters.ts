import { categoryBySlug, categoryName } from "@/lib/data/categories";
import { products } from "@/lib/data/products";
import type { CategorySlug, Product, SortKey } from "@/lib/types";

export interface ShopFilters {
  categories: CategorySlug[];
  /** Upper price bound in cents; `null` means no bound. */
  maxPriceCents: number | null;
  /** Minimum star rating, 0 means no bound. */
  minRating: number;
  inStockOnly: boolean;
  onSaleOnly: boolean;
  /** Free-text search over the product name. */
  query: string;
  sort: SortKey;
}

export const SORT_KEYS: SortKey[] = [
  "popular",
  "priceAsc",
  "priceDesc",
  "newest",
  "rating",
];

/** Highest price in the catalogue, used as the slider's upper bound. */
export const PRICE_CEILING_CENTS = Math.max(
  ...products.map((p) => p.priceCents),
);

export const emptyFilters: ShopFilters = {
  categories: [],
  maxPriceCents: null,
  minRating: 0,
  inStockOnly: false,
  onSaleOnly: false,
  query: "",
  sort: "popular",
};

function isCategorySlug(value: string): value is CategorySlug {
  return categoryBySlug.has(value as CategorySlug);
}

function isSortKey(value: string): value is SortKey {
  return (SORT_KEYS as string[]).includes(value);
}

/**
 * Reads filter state out of the URL.
 *
 * Unknown or malformed values are dropped rather than throwing, so a
 * hand-edited or stale link still renders a sensible page.
 */
export function filtersFromParams(
  params: URLSearchParams | ReadonlyURLSearchParamsLike,
): ShopFilters {
  const categories = (params.get("category") ?? "")
    .split(",")
    .map((slug) => slug.trim())
    .filter(isCategorySlug);

  const rawMax = Number(params.get("max"));
  const maxPriceCents =
    Number.isFinite(rawMax) && rawMax > 0 ? Math.round(rawMax) : null;

  const rawRating = Number(params.get("rating"));
  const minRating =
    Number.isFinite(rawRating) && rawRating > 0 ? Math.min(5, rawRating) : 0;

  const rawSort = params.get("sort") ?? "";

  return {
    categories: Array.from(new Set(categories)),
    maxPriceCents,
    minRating,
    inStockOnly: params.get("stock") === "1",
    onSaleOnly: params.get("sale") === "1",
    query: (params.get("q") ?? "").trim(),
    sort: isSortKey(rawSort) ? rawSort : "popular",
  };
}

/** Minimal shape shared by `URLSearchParams` and Next's readonly variant. */
interface ReadonlyURLSearchParamsLike {
  get(name: string): string | null;
}

/** Serialises filter state back into a query string, omitting defaults. */
export function paramsFromFilters(filters: ShopFilters): string {
  const params = new URLSearchParams();
  if (filters.categories.length > 0) {
    params.set("category", filters.categories.join(","));
  }
  if (filters.maxPriceCents !== null) {
    params.set("max", String(filters.maxPriceCents));
  }
  if (filters.minRating > 0) params.set("rating", String(filters.minRating));
  if (filters.inStockOnly) params.set("stock", "1");
  if (filters.onSaleOnly) params.set("sale", "1");
  if (filters.query) params.set("q", filters.query);
  if (filters.sort !== "popular") params.set("sort", filters.sort);
  // Commas are legal unencoded in a query string; `toString` escapes them to
  // %2C, which makes shared links noisier than they need to be.
  return params.toString().replace(/%2C/g, ",");
}


export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .trim();
}

export function searchMatchesProduct(product: Product, query: string): boolean {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) return false;

  const tokens = normQuery.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return false;

  const kmName = normalizeSearchText(product.name.km);
  const enName = normalizeSearchText(product.name.en);
  const kmDesc = normalizeSearchText(product.description.km);
  const enDesc = normalizeSearchText(product.description.en);
  const kmCat = normalizeSearchText(categoryName(product.category, "km"));
  const enCat = normalizeSearchText(categoryName(product.category, "en"));
  const slug = normalizeSearchText(product.slug);

  const searchable = `${kmName} ${enName} ${kmDesc} ${enDesc} ${kmCat} ${enCat} ${slug}`;

  return tokens.every((token) => searchable.includes(token));
}

const comparators: Record<SortKey, (a: Product, b: Product) => number> = {
  popular: (a, b) => b.popularity - a.popularity,
  priceAsc: (a, b) => a.priceCents - b.priceCents,
  priceDesc: (a, b) => b.priceCents - a.priceCents,
  newest: (a, b) => b.addedAt.localeCompare(a.addedAt),
  rating: (a, b) => b.rating - a.rating,
};

/** Applies filters then sorting. Pure, so it is cheap to run on every render. */
export function applyFilters(filters: ShopFilters): Product[] {
  const matched = products.filter((product) => {
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(product.category)
    ) {
      return false;
    }
    if (
      filters.maxPriceCents !== null &&
      product.priceCents > filters.maxPriceCents
    ) {
      return false;
    }
    if (product.rating < filters.minRating) return false;
    if (filters.inStockOnly && !product.inStock) return false;
    if (filters.onSaleOnly && product.originalPriceCents === undefined) {
      return false;
    }
    if (filters.query && !searchMatchesProduct(product, filters.query)) {
      return false;
    }
    return true;
  });

  return matched.sort(comparators[filters.sort]);
}

/** True when anything other than the sort order has been narrowed. */
export function hasActiveFilters(filters: ShopFilters): boolean {
  return (
    filters.categories.length > 0 ||
    filters.maxPriceCents !== null ||
    filters.minRating > 0 ||
    filters.inStockOnly ||
    filters.onSaleOnly ||
    filters.query.length > 0
  );
}

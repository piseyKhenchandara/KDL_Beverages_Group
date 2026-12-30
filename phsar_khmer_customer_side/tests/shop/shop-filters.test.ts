import { describe, expect, it } from "vitest";
import { products } from "@/lib/data/products";
import {
  type ShopFilters,
  PRICE_CEILING_CENTS,
  applyFilters,
  emptyFilters,
  filtersFromParams,
  hasActiveFilters,
  paramsFromFilters,
} from "@/lib/shop-filters";

const parse = (query: string) => filtersFromParams(new URLSearchParams(query));

describe("filtersFromParams", () => {
  it("defaults to no narrowing and popular sort", () => {
    expect(parse("")).toEqual(emptyFilters);
  });

  it("reads a single category", () => {
    expect(parse("category=leafy-greens").categories).toEqual(["leafy-greens"]);
  });

  it("reads several comma-separated categories", () => {
    expect(parse("category=leafy-greens,fruits").categories).toEqual([
      "leafy-greens",
      "fruits",
    ]);
  });

  it("drops unknown categories instead of throwing", () => {
    expect(parse("category=leafy-greens,wormfood").categories).toEqual([
      "leafy-greens",
    ]);
  });

  it("de-duplicates repeated categories", () => {
    expect(parse("category=fruits,fruits").categories).toEqual(["fruits"]);
  });

  it("reads the price ceiling and ignores nonsense", () => {
    expect(parse("max=500").maxPriceCents).toBe(500);
    expect(parse("max=abc").maxPriceCents).toBeNull();
    expect(parse("max=-5").maxPriceCents).toBeNull();
  });

  it("reads and clamps the minimum rating", () => {
    expect(parse("rating=4.5").minRating).toBe(4.5);
    expect(parse("rating=99").minRating).toBe(5);
    expect(parse("rating=nope").minRating).toBe(0);
  });

  it("reads the boolean flags only from an explicit 1", () => {
    expect(parse("stock=1").inStockOnly).toBe(true);
    expect(parse("stock=0").inStockOnly).toBe(false);
    expect(parse("sale=1").onSaleOnly).toBe(true);
  });

  it("trims the search query", () => {
    expect(parse("q=%20%20ស្វាយ%20").query).toBe("ស្វាយ");
  });

  it("falls back to popular for an unknown sort", () => {
    expect(parse("sort=priceAsc").sort).toBe("priceAsc");
    expect(parse("sort=sideways").sort).toBe("popular");
  });
});

describe("paramsFromFilters", () => {
  it("omits every default", () => {
    expect(paramsFromFilters(emptyFilters)).toBe("");
  });

  it("keeps commas unencoded so shared links stay readable", () => {
    expect(
      paramsFromFilters({
        ...emptyFilters,
        categories: ["leafy-greens", "fruits"],
      }),
    ).toBe("category=leafy-greens,fruits");
  });

  it("round-trips a fully populated filter set", () => {
    const filters = {
      categories: ["leafy-greens", "fruits"],
      maxPriceCents: 900,
      minRating: 4.5,
      inStockOnly: true,
      onSaleOnly: true,
      query: "ស្វាយ",
      sort: "priceDesc",
    } as const satisfies Readonly<ShopFilters>;

    expect(parse(paramsFromFilters(filters))).toEqual(filters);
  });
});

describe("applyFilters", () => {
  it("returns the whole catalogue by default", () => {
    expect(applyFilters(emptyFilters)).toHaveLength(products.length);
  });

  it("narrows to the chosen categories", () => {
    const result = applyFilters({ ...emptyFilters, categories: ["fruits"] });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.category === "fruits")).toBe(true);
  });

  it("treats several categories as a union", () => {
    const result = applyFilters({
      ...emptyFilters,
      categories: ["fruits", "pre-cut-packaged"],
    });
    expect(
      result.every((p) => p.category === "fruits" || p.category === "pre-cut-packaged"),
    ).toBe(true);
  });

  it("respects the price ceiling", () => {
    const result = applyFilters({ ...emptyFilters, maxPriceCents: 200 });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.priceCents <= 200)).toBe(true);
  });

  it("respects the minimum rating", () => {
    const result = applyFilters({ ...emptyFilters, minRating: 4.8 });
    expect(result.every((p) => p.rating >= 4.8)).toBe(true);
  });

  it("can hide out-of-stock products", () => {
    const all = applyFilters(emptyFilters);
    const inStock = applyFilters({ ...emptyFilters, inStockOnly: true });
    expect(inStock.length).toBeLessThan(all.length);
    expect(inStock.every((p) => p.inStock)).toBe(true);
  });

  it("can show only discounted products", () => {
    const result = applyFilters({ ...emptyFilters, onSaleOnly: true });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.originalPriceCents !== undefined)).toBe(true);
  });

  it("matches the search query against the Khmer name", () => {
    const result = applyFilters({ ...emptyFilters, query: "ស្វាយ" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.name.km.includes("ស្វាយ"))).toBe(true);
  });

  it("returns nothing when filters cannot all be satisfied", () => {
    expect(
      applyFilters({ ...emptyFilters, maxPriceCents: 100, categories: ["pre-cut-packaged"] }),
    ).toEqual([]);
  });

  it("sorts by price ascending and descending", () => {
    const asc = applyFilters({ ...emptyFilters, sort: "priceAsc" });
    const desc = applyFilters({ ...emptyFilters, sort: "priceDesc" });

    for (let i = 1; i < asc.length; i += 1) {
      expect(asc[i].priceCents).toBeGreaterThanOrEqual(asc[i - 1].priceCents);
    }
    expect(desc[0].priceCents).toBe(asc[asc.length - 1].priceCents);
  });

  it("sorts by rating and by newest", () => {
    const byRating = applyFilters({ ...emptyFilters, sort: "rating" });
    for (let i = 1; i < byRating.length; i += 1) {
      expect(byRating[i].rating).toBeLessThanOrEqual(byRating[i - 1].rating);
    }

    const byNewest = applyFilters({ ...emptyFilters, sort: "newest" });
    for (let i = 1; i < byNewest.length; i += 1) {
      expect(
        byNewest[i].addedAt.localeCompare(byNewest[i - 1].addedAt),
      ).toBeLessThanOrEqual(0);
    }
  });

  it("does not mutate the source catalogue when sorting", () => {
    const originalOrder = products.map((p) => p.id);
    applyFilters({ ...emptyFilters, sort: "priceDesc" });
    expect(products.map((p) => p.id)).toEqual(originalOrder);
  });
});

describe("hasActiveFilters", () => {
  it("is false for defaults, and for a sort-only change", () => {
    expect(hasActiveFilters(emptyFilters)).toBe(false);
    expect(hasActiveFilters({ ...emptyFilters, sort: "newest" })).toBe(false);
  });

  it("is true for any narrowing filter", () => {
    expect(hasActiveFilters({ ...emptyFilters, categories: ["fruits"] })).toBe(true);
    expect(hasActiveFilters({ ...emptyFilters, maxPriceCents: 500 })).toBe(true);
    expect(hasActiveFilters({ ...emptyFilters, minRating: 4 })).toBe(true);
    expect(hasActiveFilters({ ...emptyFilters, inStockOnly: true })).toBe(true);
    expect(hasActiveFilters({ ...emptyFilters, onSaleOnly: true })).toBe(true);
    expect(hasActiveFilters({ ...emptyFilters, query: "x" })).toBe(true);
  });
});

describe("PRICE_CEILING_CENTS", () => {
  it("is the most expensive product in the catalogue", () => {
    expect(PRICE_CEILING_CENTS).toBe(
      Math.max(...products.map((p) => p.priceCents)),
    );
  });
});

describe("bilingual search engine", () => {
  it("matches English queries like cabbage, broccoli, mango", () => {
    const cabbage = applyFilters({ ...emptyFilters, query: "cabbage" });
    expect(cabbage.length).toBeGreaterThan(0);
    expect(cabbage[0].name.en.toLowerCase()).toContain("cabbage");

    const broccoli = applyFilters({ ...emptyFilters, query: "broccoli" });
    expect(broccoli.length).toBeGreaterThan(0);

    const mango = applyFilters({ ...emptyFilters, query: "mango" });
    expect(mango.length).toBeGreaterThan(0);
  });

  it("matches Khmer queries like ស្ពៃ, ខាត់ណា, ស្វាយ", () => {
    const spey = applyFilters({ ...emptyFilters, query: "ស្ពៃ" });
    expect(spey.length).toBeGreaterThan(0);

    const khna = applyFilters({ ...emptyFilters, query: "ខាត់ណា" });
    expect(khna.length).toBeGreaterThan(0);

    const svay = applyFilters({ ...emptyFilters, query: "ស្វាយ" });
    expect(svay.length).toBeGreaterThan(0);
  });

  it("matches category terms in Khmer like បន្លែ, ផ្លែឈើ, សាច់", () => {
    const veg = applyFilters({ ...emptyFilters, query: "បន្លែ" });
    expect(veg.length).toBeGreaterThan(0);

    const fruit = applyFilters({ ...emptyFilters, query: "ផ្លែឈើ" });
    expect(fruit.length).toBeGreaterThan(0);

    const meat = applyFilters({ ...emptyFilters, query: "សាច់" });
    expect(meat.length).toBeGreaterThan(0);
  });
});

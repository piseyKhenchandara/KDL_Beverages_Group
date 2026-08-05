import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { categories, categoryBySlug, categoryName } from "@/lib/data/categories";
import {
  cheapestInCategory,
  productBySlug,
  products,
  productsByCategory,
  relatedProducts,
} from "@/lib/data/products";
import { promoBanners } from "@/lib/data/banners";
import { km } from "@/lib/i18n/km";

const publicDir = join(process.cwd(), "public");

/** Every referenced asset path must resolve to a real file in `public/`. */
function assetExists(path: string) {
  return existsSync(join(publicDir, path));
}

describe("catalogue shape", () => {
  it("has 24 products", () => {
    expect(products).toHaveLength(24);
  });

  it("has 5 categories", () => {
    expect(categories).toHaveLength(5);
  });

  it("uses unique ids and slugs", () => {
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
  });

  it("assigns every product to a declared category", () => {
    for (const product of products) {
      expect(categoryBySlug.has(product.category)).toBe(true);
    }
  });

  it("gives every category at least two products", () => {
    for (const category of categories) {
      expect(productsByCategory(category.slug).length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("product invariants", () => {
  it("prices are positive whole cents", () => {
    for (const product of products) {
      expect(Number.isInteger(product.priceCents)).toBe(true);
      expect(product.priceCents).toBeGreaterThan(0);
    }
  });

  it("a sale price is always below its original price", () => {
    for (const product of products) {
      if (product.originalPriceCents !== undefined) {
        expect(product.originalPriceCents).toBeGreaterThan(product.priceCents);
      }
    }
  });

  it("ratings sit between 0 and 5", () => {
    for (const product of products) {
      expect(product.rating).toBeGreaterThan(0);
      expect(product.rating).toBeLessThanOrEqual(5);
    }
  });

  it("every product has at least one variant, and variant prices are sane", () => {
    for (const product of products) {
      expect(product.variants.length).toBeGreaterThan(0);
      expect(new Set(product.variants.map((v) => v.id)).size).toBe(
        product.variants.length,
      );
      for (const variant of product.variants) {
        expect(variant.priceCents).toBeGreaterThan(0);
        if (variant.originalPriceCents !== undefined) {
          expect(variant.originalPriceCents).toBeGreaterThan(variant.priceCents);
        }
      }
    }
  });

  it("the first variant matches the product's headline price", () => {
    for (const product of products) {
      expect(product.variants[0].priceCents).toBe(product.priceCents);
      expect(product.variants[0].originalPriceCents).toBe(
        product.originalPriceCents,
      );
    }
  });

  it("names, units and descriptions are written in Khmer script", () => {
    const khmerScript = /[\u1780-\u17FF]/;
    for (const product of products) {
      expect(product.name.km).toMatch(khmerScript);
      expect(product.unit.km).toMatch(khmerScript);
      expect(product.description.km).toMatch(khmerScript);
    }
    for (const category of categories) {
      expect(category.name.km).toMatch(khmerScript);
    }
  });

  it("has nutrition rows for every product", () => {
    for (const product of products) {
      expect(product.nutrition.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("has slugs that are URL-safe", () => {
    for (const product of products) {
      expect(product.slug).toMatch(/^[a-z0-9-]+$/);
    }
  });
});

describe("referenced artwork exists on disk", () => {
  it("product images resolve", () => {
    for (const product of products) {
      expect(product.images.length).toBeGreaterThan(0);
      for (const image of product.images) {
        expect(assetExists(image), `${product.slug} → ${image}`).toBe(true);
      }
    }
  });

  it("category icons resolve", () => {
    for (const category of categories) {
      expect(assetExists(category.icon), category.icon).toBe(true);
    }
  });

  it("banner images resolve", () => {
    for (const banner of promoBanners("km")) {
      expect(assetExists(banner.image), banner.image).toBe(true);
    }
  });
});

describe("helpers", () => {
  it("cheapestInCategory returns the lowest price in that category", () => {
    for (const category of categories) {
      const expected = Math.min(
        ...productsByCategory(category.slug).map((p) => p.priceCents),
      );
      expect(cheapestInCategory(category.slug)).toBe(expected);
    }
  });

  it("relatedProducts stays inside the category and excludes itself", () => {
    const product = products[0];
    const related = relatedProducts(product.slug);
    expect(related.length).toBeGreaterThan(0);
    for (const item of related) {
      expect(item.category).toBe(product.category);
      expect(item.slug).not.toBe(product.slug);
    }
  });

  it("relatedProducts returns nothing for an unknown slug", () => {
    expect(relatedProducts("does-not-exist")).toEqual([]);
  });

  it("productBySlug indexes every product", () => {
    for (const product of products) {
      expect(productBySlug.get(product.slug)).toBe(product);
    }
  });

  it("categoryName falls back to the slug when unknown", () => {
    expect(categoryName("leafy-greens")).toBe("បន្លែស្លឹកបៃតង");
    expect(categoryName("nope")).toBe("nope");
  });
});

describe("Khmer dictionary", () => {
  /** Walk the dictionary, resolving the function entries with sample input. */
  function collectStrings(value: unknown, out: string[] = []): string[] {
    if (typeof value === "string") {
      out.push(value);
    } else if (typeof value === "function") {
      out.push(String((value as (n: never) => string)(2 as never)));
    } else if (value && typeof value === "object") {
      for (const child of Object.values(value)) collectStrings(child, out);
    }
    return out;
  }

  const all = collectStrings(km);

  it("is non-trivial", () => {
    expect(all.length).toBeGreaterThan(100);
  });

  it("contains no empty strings", () => {
    for (const entry of all) {
      expect(entry.trim().length).toBeGreaterThan(0);
    }
  });

  it("contains no Khmer numerals — numbers use Western digits throughout", () => {
    const khmerDigits = /[\u17E0-\u17E9]/;
    for (const entry of all) {
      expect(khmerDigits.test(entry), `Khmer numeral in: ${entry}`).toBe(false);
    }
  });

  it("has no leftover Latin placeholder copy in user-facing labels", () => {
    expect(km.brand.name).not.toMatch(/lorem/i);
    expect(km.hero.titleLine1).toMatch(/[\u1780-\u17FF]/);
    expect(km.nav.home).toMatch(/[\u1780-\u17FF]/);
  });

  it("interpolating helpers substitute their argument", () => {
    expect(km.shop.resultCount(24)).toContain("24");
    expect(km.cart.itemCount(3)).toContain("3");
    expect(km.product.reviewCount(128)).toContain("128");
    expect(km.cart.promoApplied("FRESH20")).toContain("FRESH20");
  });
});

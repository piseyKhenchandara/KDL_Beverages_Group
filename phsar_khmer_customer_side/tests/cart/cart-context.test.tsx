import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { CartProvider, useCart } from "@/lib/cart-context";
import { productById } from "@/lib/data/products";

function setup() {
  return renderHook(() => useCart(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <CartProvider>{children}</CartProvider>
    ),
  });
}

/** Price of a given product/variant pair, for expectation maths. */
function price(productId: string, variantId: string) {
  const product = productById.get(productId)!;
  return product.variants.find((v) => v.id === variantId)!.priceCents;
}

describe("cart provider", () => {
  it("starts seeded so the cart screen is never empty in a review", () => {
    const { result } = setup();
    expect(result.current.lines).toHaveLength(3);
    expect(result.current.itemCount).toBe(4);
  });

  it("resolves each line to its product and variant", () => {
    const { result } = setup();
    for (const line of result.current.lines) {
      expect(line.product.id).toBe(line.productId);
      expect(line.variant.id).toBe(line.variantId);
      expect(line.totalCents).toBe(line.variant.priceCents * line.quantity);
    }
  });

  it("computes the subtotal from line totals", () => {
    const { result } = setup();
    const expected = result.current.lines.reduce(
      (sum, line) => sum + line.totalCents,
      0,
    );
    expect(result.current.subtotalCents).toBe(expected);
  });

  it("appends a new product as a new line", () => {
    const { result } = setup();
    const before = result.current.lines.length;

    act(() => result.current.add("p03", "v-bunch"));

    expect(result.current.lines).toHaveLength(before + 1);
    expect(result.current.itemCount).toBe(5);
  });

  it("merges into the existing line when the same variant is added again", () => {
    const { result } = setup();
    const before = result.current.lines.length;

    act(() => result.current.add("p01", "v-1kg"));

    expect(result.current.lines).toHaveLength(before);
    const line = result.current.lines.find((l) => l.productId === "p01")!;
    expect(line.quantity).toBe(2);
  });

  it("treats different variants of one product as separate lines", () => {
    const { result } = setup();
    const before = result.current.lines.length;

    act(() => result.current.add("p01", "v-2kg"));

    expect(result.current.lines).toHaveLength(before + 1);
  });

  it("adds a requested quantity in one go", () => {
    const { result } = setup();
    act(() => result.current.add("p03", "v-bunch", 4));
    const line = result.current.lines.find((l) => l.productId === "p03")!;
    expect(line.quantity).toBe(4);
  });

  it("updates a quantity and the subtotal together", () => {
    const { result } = setup();
    act(() => result.current.setQuantity("p09", "v-bunch", 5));

    const line = result.current.lines.find((l) => l.productId === "p09")!;
    expect(line.quantity).toBe(5);
    expect(line.totalCents).toBe(price("p09", "v-bunch") * 5);
  });

  it("removes the line when a quantity drops to zero", () => {
    const { result } = setup();
    act(() => result.current.setQuantity("p09", "v-bunch", 0));
    expect(result.current.lines.some((l) => l.productId === "p09")).toBe(false);
  });

  it("caps quantities at 99", () => {
    const { result } = setup();
    act(() => result.current.setQuantity("p01", "v-1kg", 500));
    const line = result.current.lines.find((l) => l.productId === "p01")!;
    expect(line.quantity).toBe(99);

    act(() => result.current.add("p01", "v-1kg", 10));
    expect(
      result.current.lines.find((l) => l.productId === "p01")!.quantity,
    ).toBe(99);
  });

  it("removes a line outright", () => {
    const { result } = setup();
    act(() => result.current.remove("p18", "v-1l"));
    expect(result.current.lines.some((l) => l.productId === "p18")).toBe(false);
  });

  it("empties the cart", () => {
    const { result } = setup();
    act(() => result.current.clear());
    expect(result.current.lines).toHaveLength(0);
    expect(result.current.itemCount).toBe(0);
    expect(result.current.subtotalCents).toBe(0);
  });

  it("ignores lines pointing at products or variants that no longer exist", () => {
    const { result } = setup();
    const before = result.current.lines.length;

    act(() => result.current.add("does-not-exist", "v-1kg"));
    act(() => result.current.add("p01", "no-such-variant"));

    expect(result.current.lines).toHaveLength(before);
  });
});

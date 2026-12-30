import { describe, expect, it } from "vitest";
import {
  DELIVERY_FEE_CENTS,
  FREE_DELIVERY_THRESHOLD_CENTS,
  calculateTotals,
  findPromoCode,
} from "@/lib/promo-codes";

describe("findPromoCode", () => {
  it("matches the known code regardless of case or padding", () => {
    expect(findPromoCode("FRESH20")?.rate).toBe(0.2);
    expect(findPromoCode("fresh20")?.rate).toBe(0.2);
    expect(findPromoCode("  FrEsh20  ")?.rate).toBe(0.2);
  });

  it("rejects anything else", () => {
    expect(findPromoCode("NOPE")).toBeNull();
    expect(findPromoCode("")).toBeNull();
  });
});

describe("calculateTotals", () => {
  it("charges delivery below the free threshold", () => {
    const totals = calculateTotals(1000, null);
    expect(totals.discountCents).toBe(0);
    expect(totals.deliveryCents).toBe(DELIVERY_FEE_CENTS);
    expect(totals.totalCents).toBe(1000 + DELIVERY_FEE_CENTS);
  });

  it("waives delivery at or above the threshold", () => {
    const totals = calculateTotals(FREE_DELIVERY_THRESHOLD_CENTS, null);
    expect(totals.deliveryCents).toBe(0);
    expect(totals.totalCents).toBe(FREE_DELIVERY_THRESHOLD_CENTS);
  });

  it("applies a percentage discount to the subtotal", () => {
    const totals = calculateTotals(1000, { code: "FRESH20", rate: 0.2 });
    expect(totals.discountCents).toBe(200);
    expect(totals.totalCents).toBe(800 + DELIVERY_FEE_CENTS);
  });

  it("assesses the delivery threshold after the discount", () => {
    // 2100 is above the threshold, but 20% off drops it below.
    const totals = calculateTotals(2100, { code: "FRESH20", rate: 0.2 });
    expect(totals.discountCents).toBe(420);
    expect(totals.deliveryCents).toBe(DELIVERY_FEE_CENTS);
    expect(totals.totalCents).toBe(1680 + DELIVERY_FEE_CENTS);
  });

  it("rounds the discount to whole cents", () => {
    expect(calculateTotals(999, { code: "FRESH20", rate: 0.2 }).discountCents).toBe(
      200,
    );
  });

  it("charges nothing at all for an empty cart", () => {
    const totals = calculateTotals(0, null);
    expect(totals).toEqual({
      subtotalCents: 0,
      discountCents: 0,
      deliveryCents: 0,
      totalCents: 0,
    });
  });
});

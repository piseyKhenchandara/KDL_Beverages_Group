import { describe, expect, it } from "vitest";
import { discountPercent, formatRating, formatUsd } from "@/lib/format";

describe("formatUsd", () => {
  it("renders whole dollars with two decimal places", () => {
    expect(formatUsd(100)).toBe("$1.00");
    expect(formatUsd(0)).toBe("$0.00");
  });

  it("pads single-digit cents", () => {
    expect(formatUsd(99)).toBe("$0.99");
    expect(formatUsd(105)).toBe("$1.05");
    expect(formatUsd(150)).toBe("$1.50");
  });

  it("matches the price points used in the reference design", () => {
    expect(formatUsd(12099)).toBe("$120.99");
    expect(formatUsd(8399)).toBe("$83.99");
    expect(formatUsd(299)).toBe("$2.99");
  });

  it("groups thousands", () => {
    expect(formatUsd(123456)).toBe("$1,234.56");
    expect(formatUsd(100000000)).toBe("$1,000,000.00");
  });

  it("rounds fractional cents rather than truncating", () => {
    expect(formatUsd(149.5)).toBe("$1.50");
    expect(formatUsd(149.4)).toBe("$1.49");
  });

  it("renders negatives with the sign before the symbol", () => {
    expect(formatUsd(-250)).toBe("-$2.50");
  });

  it("degrades safely on non-finite input", () => {
    expect(formatUsd(Number.NaN)).toBe("$0.00");
    expect(formatUsd(Number.POSITIVE_INFINITY)).toBe("$0.00");
  });
});

describe("discountPercent", () => {
  it("returns null when there is no original price", () => {
    expect(discountPercent(499)).toBeNull();
  });

  it("returns null when the original price is not higher", () => {
    expect(discountPercent(499, 499)).toBeNull();
    expect(discountPercent(499, 400)).toBeNull();
  });

  it("rounds to a whole percentage", () => {
    expect(discountPercent(499, 600)).toBe(17);
    expect(discountPercent(299, 399)).toBe(25);
    expect(discountPercent(50, 100)).toBe(50);
  });
});

describe("formatRating", () => {
  it("always shows one decimal place", () => {
    expect(formatRating(4.8)).toBe("4.8");
    expect(formatRating(5)).toBe("5.0");
  });
});

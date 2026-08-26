import { describe, expect, it } from "vitest";
import {
  emptyDelivery,
  makeOrderNumber,
  paymentMethods,
  provinces,
  validateDelivery,
} from "@/lib/checkout";

const valid = {
  name: "សុខ សំណាង",
  phone: "012 345 678",
  province: "រាជធានីភ្នំពេញ",
  address: "ផ្ទះលេខ 12, ផ្លូវ 271",
  note: "",
};

describe("validateDelivery", () => {
  it("reports every missing required field", () => {
    const errors = validateDelivery(emptyDelivery);
    expect(errors).toEqual({
      province: "provinceRequired",
      address: "addressRequired",
    });
  });

  it("passes a complete form", () => {
    expect(validateDelivery(valid)).toEqual({});
  });

  it("does not require the note", () => {
    expect(validateDelivery({ ...valid, note: "" })).toEqual({});
  });

  it("rejects whitespace-only address", () => {
    const errors = validateDelivery({ ...valid, address: "  " });
    expect(errors.address).toBe("addressRequired");
  });
});

describe("reference data", () => {
  it("lists provinces in Khmer, starting with Phnom Penh", () => {
    expect(provinces.km[0]).toBe("រាជធានីភ្នំពេញ");
    expect(provinces.km.length).toBeGreaterThan(10);
    for (const province of provinces.km) {
      expect(province).toMatch(/[\u1780-\u17FF]/);
    }
  });

  it("offers the four expected payment methods with unique ids", () => {
    expect(paymentMethods("km").map((m) => m.id)).toEqual([
      "aba",
      "acelida",
      "chipmong",
      "wing",
    ]);
    expect(new Set(paymentMethods("km").map((m) => m.id)).size).toBe(4);
  });
});

describe("makeOrderNumber", () => {
  it("formats a #PK- reference with six chars", () => {
    expect(makeOrderNumber()).toMatch(/^#PK-[A-Z0-9]{6}$/);
  });
});

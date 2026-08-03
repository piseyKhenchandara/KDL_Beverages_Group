import { describe, expect, it } from "vitest";
import {
  emptyDelivery,
  makeOrderNumber,
  paymentMethods,
  provinces,
  validateDelivery,
} from "@/lib/checkout";
import { km } from "@/lib/i18n/km";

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
      name: km.checkout.errors.nameRequired,
      phone: km.checkout.errors.phoneRequired,
      province: km.checkout.errors.provinceRequired,
      address: km.checkout.errors.addressRequired,
    });
  });

  it("passes a complete form", () => {
    expect(validateDelivery(valid)).toEqual({});
  });

  it("does not require the note", () => {
    expect(validateDelivery({ ...valid, note: "" })).toEqual({});
  });

  it("rejects whitespace-only text fields", () => {
    const errors = validateDelivery({ ...valid, name: "   ", address: "  " });
    expect(errors.name).toBe(km.checkout.errors.nameRequired);
    expect(errors.address).toBe(km.checkout.errors.addressRequired);
  });

  it("accepts Cambodian mobile numbers with or without spaces and dashes", () => {
    for (const phone of ["012345678", "012 345 678", "012-345-678", "0977123456"]) {
      expect(validateDelivery({ ...valid, phone }).phone).toBeUndefined();
    }
  });

  it("accepts a number without the leading zero", () => {
    expect(validateDelivery({ ...valid, phone: "12345678" }).phone).toBeUndefined();
  });

  it("rejects numbers that are too short or too long", () => {
    for (const phone of ["123", "01234", "01234567890123"]) {
      expect(validateDelivery({ ...valid, phone }).phone).toBe(
        km.checkout.errors.phoneInvalid,
      );
    }
  });

  it("rejects non-numeric phone input", () => {
    expect(validateDelivery({ ...valid, phone: "abcdefghi" }).phone).toBe(
      km.checkout.errors.phoneInvalid,
    );
  });

  it("distinguishes an empty phone from an invalid one", () => {
    expect(validateDelivery({ ...valid, phone: "" }).phone).toBe(
      km.checkout.errors.phoneRequired,
    );
    expect(validateDelivery({ ...valid, phone: "   " }).phone).toBe(
      km.checkout.errors.phoneRequired,
    );
  });
});

describe("reference data", () => {
  it("lists provinces in Khmer, starting with Phnom Penh", () => {
    expect(provinces[0]).toBe("រាជធានីភ្នំពេញ");
    expect(provinces.length).toBeGreaterThan(10);
    for (const province of provinces) {
      expect(province).toMatch(/[\u1780-\u17FF]/);
    }
  });

  it("offers the four expected payment methods with unique ids", () => {
    expect(paymentMethods.map((m) => m.id)).toEqual(["aba", "wing", "card", "cod"]);
    expect(new Set(paymentMethods.map((m) => m.id)).size).toBe(4);
  });
});

describe("makeOrderNumber", () => {
  it("formats a KH- reference with six digits", () => {
    expect(makeOrderNumber(1738000123456)).toBe("KH-123456");
    expect(makeOrderNumber()).toMatch(/^KH-\d{6}$/);
  });
});

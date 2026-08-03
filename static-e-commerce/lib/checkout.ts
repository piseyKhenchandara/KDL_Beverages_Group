import { km } from "@/lib/i18n/km";

/** Cambodian provinces and municipalities, for the delivery select. */
export const provinces = [
  "រាជធានីភ្នំពេញ",
  "កណ្តាល",
  "កំពង់ចាម",
  "កំពង់ស្ពឺ",
  "កំពង់ធំ",
  "កំពង់ឆ្នាំង",
  "កំពត",
  "តាកែវ",
  "បាត់ដំបង",
  "សៀមរាប",
  "ព្រះសីហនុ",
  "ព្រៃវែង",
  "បន្ទាយមានជ័យ",
  "ស្វាយរៀង",
] as const;

export type PaymentMethodId = "aba" | "wing" | "card" | "cod";

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  note: string;
  icon: string;
}

export const paymentMethods: PaymentMethod[] = [
  {
    id: "aba",
    label: km.checkout.payment.aba,
    note: km.checkout.payment.abaNote,
    icon: "/placeholders/pay-aba.svg",
  },
  {
    id: "wing",
    label: km.checkout.payment.wing,
    note: km.checkout.payment.wingNote,
    icon: "/placeholders/pay-wing.svg",
  },
  {
    id: "card",
    label: km.checkout.payment.card,
    note: km.checkout.payment.cardNote,
    icon: "/placeholders/pay-visa.svg",
  },
  {
    id: "cod",
    label: km.checkout.payment.cod,
    note: km.checkout.payment.codNote,
    icon: "/placeholders/pay-cod.svg",
  },
];

export interface DeliveryDetails {
  name: string;
  phone: string;
  province: string;
  address: string;
  note: string;
}

export const emptyDelivery: DeliveryDetails = {
  name: "",
  phone: "",
  province: "",
  address: "",
  note: "",
};

export type DeliveryErrors = Partial<
  Record<keyof Omit<DeliveryDetails, "note">, string>
>;

/**
 * Validates the delivery step.
 *
 * Phone check accepts 9–10 digits, ignoring spaces and dashes, which covers
 * Cambodian mobile numbers written either way.
 */
export function validateDelivery(details: DeliveryDetails): DeliveryErrors {
  const errors: DeliveryErrors = {};

  if (!details.name.trim()) {
    errors.name = km.checkout.errors.nameRequired;
  }

  const digits = details.phone.replace(/[\s-]/g, "");
  if (!digits) {
    errors.phone = km.checkout.errors.phoneRequired;
  } else if (!/^0?\d{8,9}$/.test(digits)) {
    errors.phone = km.checkout.errors.phoneInvalid;
  }

  if (!details.province) {
    errors.province = km.checkout.errors.provinceRequired;
  }

  if (!details.address.trim()) {
    errors.address = km.checkout.errors.addressRequired;
  }

  return errors;
}

/** Deterministic-looking mock order reference. */
export function makeOrderNumber(seed = Date.now()): string {
  return `KH-${String(seed).slice(-6)}`;
}

import type { Locale } from "@/lib/types";
import { km } from "@/lib/i18n/km";
import { en } from "@/lib/i18n/en";

/** Cambodian provinces and municipalities, for the delivery select. */
export const provinces: Record<Locale, string[]> = {
  km: [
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
  ],
  en: [
    "Phnom Penh",
    "Kandal",
    "Kampong Cham",
    "Kampong Speu",
    "Kampong Thom",
    "Kampong Chhnang",
    "Kampot",
    "Takeo",
    "Battambang",
    "Siem Reap",
    "Preah Sihanouk",
    "Prey Veng",
    "Banteay Meanchey",
    "Svay Rieng",
  ],
};

export type PaymentMethodId = "aba" | "wing" | "card" | "cod";

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  note: string;
  icon: string;
}

const paymentDefs = [
  { id: "aba" as const, icon: "/placeholders/pay-aba.svg" },
  { id: "wing" as const, icon: "/placeholders/pay-wing.svg" },
  { id: "card" as const, icon: "/placeholders/pay-visa.svg" },
  { id: "cod" as const, icon: "/placeholders/pay-cod.svg" },
];

/** Returns the payment methods localized for the active locale. */
export function paymentMethods(locale: Locale): PaymentMethod[] {
  return paymentDefs.map((p) => ({
    id: p.id,
    label: locale === "km" ? km.checkout.payment[p.id] : en.checkout.payment[p.id],
    note: locale === "km" ? km.checkout.payment[`${p.id}Note` as const] : en.checkout.payment[`${p.id}Note` as const],
    icon: p.icon,
  }));
}

export interface DeliveryDetails {
  name: string;
  phone: string;
  province: string;
  address: string;
  note: string;
}

export type DeliveryErrors = Partial<Record<keyof DeliveryDetails, string>>;

export const emptyDelivery: DeliveryDetails = {
  name: "",
  phone: "",
  province: "",
  address: "",
  note: "",
};

/** Validates the delivery form. Returns a map of field → error key (i18n key
 *  resolved by the caller against the active dictionary). */
export function validateDelivery(values: DeliveryDetails): DeliveryErrors {
  const errors: DeliveryErrors = {};
  if (!values.name.trim()) errors.name = "nameRequired";
  if (!values.phone.trim()) {
    errors.phone = "phoneRequired";
  } else if (!/^\d{9,10}$/.test(values.phone.trim().replace(/[\s-]/g, ""))) {
    errors.phone = "phoneInvalid";
  }
  if (!values.province) errors.province = "provinceRequired";
  if (!values.address.trim()) errors.address = "addressRequired";
  return errors;
}

/** Mock order number generator. */
export function makeOrderNumber(): string {
  return `#KD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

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

export type PaymentMethodId = "aba" | "acelida" | "chipmong" | "wing";

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  note: string;
  icon: string;
}

const paymentDefs: { id: PaymentMethodId; icon: string; label: Record<Locale, string>; note: Record<Locale, string> }[] = [
  {
    id: "aba",
    icon: "/bank/aba_logo.png",
    label: { km: "ABA Bank", en: "ABA Bank" },
    note: { km: "បង់ប្រាក់តាម ABA Mobile", en: "Pay via ABA Mobile" },
  },
  {
    id: "acelida",
    icon: "/bank/acelida.png",
    label: { km: "Acelida Bank", en: "Acelida Bank" },
    note: { km: "បង់ប្រាក់តាម Acelida", en: "Pay via Acelida" },
  },
  {
    id: "chipmong",
    icon: "/bank/chipmong_bank.png",
    label: { km: "Chipmong Bank", en: "Chipmong Bank" },
    note: { km: "បង់ប្រាក់តាម Chipmong", en: "Pay via Chipmong" },
  },
  {
    id: "wing",
    icon: "/bank/wing_bank logo.png",
    label: { km: "Wing Bank", en: "Wing Bank" },
    note: { km: "បង់ប្រាក់តាម Wing Bank", en: "Pay via Wing Bank" },
  },
];

/** Returns the payment methods localized for the active locale. */
export function paymentMethods(locale: Locale): PaymentMethod[] {
  return paymentDefs.map((p) => ({
    id: p.id,
    label: p.label[locale],
    note: p.note[locale],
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
  if (!values.province) errors.province = "provinceRequired";
  if (!values.address.trim()) errors.address = "addressRequired";
  return errors;
}

/** Mock order number generator. */
export function makeOrderNumber(): string {
  return `#KD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

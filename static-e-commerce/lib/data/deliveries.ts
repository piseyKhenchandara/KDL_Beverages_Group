import type { Locale } from "@/lib/i18n/locales";

export type DeliveryStatus =
  | "pending"
  | "picked_up"
  | "in_transit"
  | "arrived"
  | "delivered"
  | "cancelled";

export interface DeliveryEvent {
  time: string;
  status: DeliveryStatus;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
}

export interface DeliveryItem {
  name: Record<Locale, string>;
  quantity: number;
  priceCents: number;
}

export interface Delivery {
  id: string;
  customer: Record<Locale, string>;
  phone: string;
  address: Record<Locale, string>;
  instructions?: Record<Locale, string>;
  items: number;
  itemDetails: DeliveryItem[];
  totalCents: number;
  deliveryFeeCents: number;
  status: DeliveryStatus;
  placedAt: string;
  eta: string;
  driver?: { name: string; phone: string; vehicle: string };
  timeline: DeliveryEvent[];
}

/** Mock delivery data shared between customer and driver views. */
export const deliveries: Delivery[] = [
  {
    id: "#DL-A7F3B2",
    customer: { km: "សុខ សំណាង", en: "Sok Sannang" },
    phone: "012 345 678",
    address: {
      km: "ផ្ទះលេខ ១២, ផ្លូវ ២៧១, បឹងកក់, ភ្នំពេញ",
      en: "House 12, Street 271, Boeung Kak, Phnom Penh",
    },
    instructions: { km: "ឡើងជាន់ ២ ទ្វារខាងស្តាំ", en: "2nd floor, door on the right" },
    items: 3,
    itemDetails: [
      { name: { km: "ផ្កាខាត់ណាស្រស់", en: "Fresh Broccoli" }, quantity: 1, priceCents: 299 },
      { name: { km: "ការ៉ុតសរីរាង្គ", en: "Organic Carrots" }, quantity: 2, priceCents: 199 },
      { name: { km: "ស្វាយកែវរមៀត", en: "Keo Romiet Mango" }, quantity: 1, priceCents: 399 },
    ],
    deliveryFeeCents: 150,
    totalCents: 1247,
    status: "in_transit",
    placedAt: "2026-08-05",
    eta: "14:00–14:30",
    driver: { name: "Dara", phone: "097 123 456", vehicle: "Wave" },
    timeline: [
      { time: "13:00", status: "pending", title: { km: "បានទទួលការបញ្ជាទិញ", en: "Order received" }, description: { km: "ការបញ្ជាទិញរបស់អ្នកត្រូវបានទទួលយក", en: "Your order has been received" } },
      { time: "13:20", status: "picked_up", title: { km: "អ្នកដឹកជញ្ជូនបានយកកញ្ចប់", en: "Driver picked up" }, description: { km: "អ្នកដឹកជញ្ជូនបានទៅយកកញ្ចប់ពីហាង", en: "Driver picked up the package from the store" } },
      { time: "13:45", status: "in_transit", title: { km: "កំពុងដឹកជញ្ជូន", en: "Out for delivery" }, description: { km: "អ្នកដឹកជញ្ជូនកំពុងនៅលើផ្លូវ", en: "Driver is on the way to you" } },
      { time: "14:15", status: "arrived", title: { km: "ដល់គោលដៅ", en: "Arrived" }, description: { km: "អ្នកដឹកជញ្ជូនបានមកដល់", en: "Driver has arrived at your location" } },
      { time: "14:20", status: "delivered", title: { km: "បានដឹកជញ្ជូន", en: "Delivered" }, description: { km: "កញ្ចប់ត្រូវបានដឹកជញ្ជូនដោយជោគជ័យ", en: "Package delivered successfully" } },
    ],
  },
  {
    id: "#DL-E9M1X8",
    customer: { km: "ចិន្តា ពិសាល", en: "Chintra Pisal" },
    phone: "097 987 654",
    address: {
      km: "ផ្ទះលេខ ៨៨, ផ្លូវ ១៩៩, ទួលគោក, ភ្នំពេញ",
      en: "House 88, Street 199, Tuol Kork, Phnom Penh",
    },
    instructions: { km: "ទ្វារក្រហម ខាងក្រោយផ្ទះ", en: "Red gate, behind the house" },
    items: 5,
    itemDetails: [
      { name: { km: "សាច់គោស្រស់", en: "Fresh Beef" }, quantity: 1, priceCents: 4099 },
      { name: { km: "ភ្លៅមាន់", en: "Whole Chicken" }, quantity: 1, priceCents: 3099 },
      { name: { km: "ទំពាំងបាយជូរ", en: "Seedless Grapes" }, quantity: 1, priceCents: 549 },
      { name: { km: "ទឹកដោះគោស្រស់", en: "Fresh Milk" }, quantity: 2, priceCents: 249 },
    ],
    deliveryFeeCents: 150,
    totalCents: 3299,
    status: "picked_up",
    placedAt: "2026-08-05",
    eta: "15:00–15:45",
    driver: { name: "Dara", phone: "097 123 456", vehicle: "Wave" },
    timeline: [
      { time: "13:30", status: "pending", title: { km: "បានទទួលការបញ្ជាទិញ", en: "Order received" }, description: { km: "ការបញ្ជាទិញរបស់អ្នកត្រូវបានទទួលយក", en: "Your order has been received" } },
      { time: "14:00", status: "picked_up", title: { km: "អ្នកដឹកជញ្ជូនបានយកកញ្ចប់", en: "Driver picked up" }, description: { km: "អ្នកដឹកជញ្ជូនបានទៅយកកញ្ចប់ពីហាង", en: "Driver picked up the package from the store" } },
      { time: "14:30", status: "in_transit", title: { km: "កំពុងដឹកជញ្ជូន", en: "Out for delivery" }, description: { km: "អ្នកដឹកជញ្ជូនកំពុងនៅលើផ្លូវ", en: "Driver is on the way to you" } },
      { time: "15:15", status: "arrived", title: { km: "ដល់គោលដៅ", en: "Arrived" }, description: { km: "អ្នកដឹកជញ្ជូនបានមកដល់", en: "Driver has arrived at your location" } },
      { time: "15:20", status: "delivered", title: { km: "បានដឹកជញ្ជូន", en: "Delivered" }, description: { km: "កញ្ចប់ត្រូវបានដឹកជញ្ជូនដោយជោគជ័យ", en: "Package delivered successfully" } },
    ],
  },
  {
    id: "#DL-K2P5Q9",
    customer: { km: "រតនៈ សុខុម", en: "Rothana Sokhom" },
    phone: "088 555 123",
    address: {
      km: "ផ្ទះលេខ ៣៤, ផ្លូវ ៣៦០, បឹងប្រាក់, ភ្នំពេញ",
      en: "House 34, Street 360, Boeung Prokat, Phnom Penh",
    },
    instructions: { km: "ទូរស័ព្ទមុនទំនលើក", en: "Call before delivering" },
    items: 2,
    itemDetails: [
      { name: { km: "ប៊ីតរូតស្រស់", en: "Fresh Beetroot" }, quantity: 2, priceCents: 299 },
      { name: { km: "ត្រសក់ខ្ចី", en: "Fresh Cucumber" }, quantity: 3, priceCents: 129 },
    ],
    deliveryFeeCents: 150,
    totalCents: 899,
    status: "pending",
    placedAt: "2026-08-05",
    eta: "16:00–16:45",
    timeline: [
      { time: "15:00", status: "pending", title: { km: "បានទទួលការបញ្ជាទិញ", en: "Order received" }, description: { km: "ការបញ្ជាទិញរបស់អ្នកត្រូវបានទទួលយក", en: "Your order has been received" } },
      { time: "15:30", status: "picked_up", title: { km: "អ្នកដឹកជញ្ជូនបានយកកញ្ចប់", en: "Driver picked up" }, description: { km: "អ្នកដឹកជញ្ជូននឹងទៅយកកញ្ចប់", en: "Driver will pick up the package" } },
      { time: "16:00", status: "in_transit", title: { km: "កំពុងដឹកជញ្ជូន", en: "Out for delivery" }, description: { km: "អ្នកដឹកជញ្ជូនកំពុងនៅលើផ្លូវ", en: "Driver is on the way to you" } },
      { time: "16:30", status: "delivered", title: { km: "បានដឹកជញ្ជូន", en: "Delivered" }, description: { km: "កញ្ចប់ត្រូវបានដឹកជញ្ជូនដោយជោគជ័យ", en: "Package delivered successfully" } },
    ],
  },
  {
    id: "#DL-W4N7J3",
    customer: { km: "ស្រី លីនា", en: "Srey Lina" },
    phone: "096 444 789",
    address: {
      km: "ផ្ទះលេខ ៧៧, ផ្លូវ ១១០, ច្រាងចំរេះ, ភ្នំពេញ",
      en: "House 77, Street 110, Chrang Chamreh, Phnom Penh",
    },
    items: 4,
    itemDetails: [
      { name: { km: "អង្ករផ្កាម្លិះ", en: "Phka Romduol Rice" }, quantity: 1, priceCents: 1899 },
      { name: { km: "ប្រេងចម្អិនអាហារ", en: "Cooking Oil" }, quantity: 1, priceCents: 429 },
    ],
    deliveryFeeCents: 0,
    totalCents: 2149,
    status: "delivered",
    placedAt: "2026-08-04",
    eta: "12:00–12:45",
    driver: { name: "Dara", phone: "097 123 456", vehicle: "Wave" },
    timeline: [
      { time: "11:00", status: "pending", title: { km: "បានទទួលការបញ្ជាទិញ", en: "Order received" }, description: { km: "ការបញ្ជាទិញរបស់អ្នកត្រូវបានទទួលយក", en: "Your order has been received" } },
      { time: "11:30", status: "picked_up", title: { km: "អ្នកដឹកជញ្ជូនបានយកកញ្ចប់", en: "Driver picked up" }, description: { km: "អ្នកដឹកជញ្ជូនបានទៅយកកញ្ចប់ពីហាង", en: "Driver picked up the package from the store" } },
      { time: "12:00", status: "in_transit", title: { km: "កំពុងដឹកជញ្ជូន", en: "Out for delivery" }, description: { km: "អ្នកដឹកជញ្ជូនកំពុងនៅលើផ្លូវ", en: "Driver is on the way to you" } },
      { time: "12:30", status: "delivered", title: { km: "បានដឹកជញ្ជូន", en: "Delivered" }, description: { km: "កញ្ចប់ត្រូវបានដឹកជញ្ជូនដោយជោគជ័យ", en: "Package delivered successfully" } },
    ],
  },
  {
    id: "#DL-R8T2Y6",
    customer: { km: "ហ៊ុន ម៉េង", en: "Hun Meng" },
    phone: "085 333 222",
    address: {
      km: "ផ្ទះលេខ ៥៦, ផ្លូវ ២៧៨, កំពងស្ពឺ, ភ្នំពេញ",
      en: "House 56, Street 278, Kampong Speu, Phnom Penh",
    },
    items: 1,
    itemDetails: [
      { name: { km: "ពងមាន់ស្រស់", en: "Fresh Eggs" }, quantity: 2, priceCents: 329 },
    ],
    deliveryFeeCents: 150,
    totalCents: 549,
    status: "delivered",
    placedAt: "2026-08-03",
    eta: "10:00–10:30",
    driver: { name: "Dara", phone: "097 123 456", vehicle: "Wave" },
    timeline: [
      { time: "09:30", status: "pending", title: { km: "បានទទួលការបញ្ជាទិញ", en: "Order received" }, description: { km: "ការបញ្ជាទិញរបស់អ្នកត្រូវបានទទួលយក", en: "Your order has been received" } },
      { time: "10:00", status: "picked_up", title: { km: "អ្នកដឹកជញ្ជូនបានយកកញ្ចប់", en: "Driver picked up" }, description: { km: "អ្នកដឹកជញ្ជូនបានទៅយកកញ្ចប់ពីហាង", en: "Driver picked up the package from the store" } },
      { time: "10:15", status: "in_transit", title: { km: "កំពុងដឹកជញ្ជូន", en: "Out for delivery" }, description: { km: "អ្នកដឹកជញ្ជូនកំពុងនៅលើផ្លូវ", en: "Driver is on the way to you" } },
      { time: "10:30", status: "delivered", title: { km: "បានដឹកជញ្ជូន", en: "Delivered" }, description: { km: "កញ្ចប់ត្រូវបានដឹកជញ្ជូនដោយជោគជ័យ", en: "Package delivered successfully" } },
    ],
  },
  {
    id: "#DL-C5L9M1",
    customer: { km: "ណែប សុផល", en: "Nep Sophal" },
    phone: "097 654 321",
    address: {
      km: "ផ្ទះលេខ ២៣, ផ្លូវ ១៧៣, ទួលស្វាយព្រៃ, ភ្នំពេញ",
      en: "House 23, Street 173, Toul Svay Prey, Phnom Penh",
    },
    items: 2,
    itemDetails: [
      { name: { km: "សាច់ជ្រូកស្រស់", en: "Fresh Pork" }, quantity: 1, priceCents: 2899 },
      { name: { km: "ផ្លែក្រូចពោធិសាត់", en: "Pursat Orange" }, quantity: 2, priceCents: 249 },
    ],
    deliveryFeeCents: 150,
    totalCents: 1099,
    status: "cancelled",
    placedAt: "2026-08-02",
    eta: "—",
    timeline: [
      { time: "16:00", status: "pending", title: { km: "បានទទួលការបញ្ជាទិញ", en: "Order received" }, description: { km: "ការបញ្ជាទិញរបស់អ្នកត្រូវបានទទួលយក", en: "Your order has been received" } },
      { time: "16:30", status: "cancelled", title: { km: "បានបោះបង់", en: "Cancelled" }, description: { km: "ការបញ្ជាទិញត្រូវបានបោះបង់ដោយអតិថិជន", en: "Order was cancelled by the customer" } },
    ],
  },
];

export function getActiveDeliveries(): Delivery[] {
  return deliveries.filter((d) => !["delivered", "cancelled"].includes(d.status));
}

export function getCompletedDeliveries(): Delivery[] {
  return deliveries.filter((d) => ["delivered", "cancelled"].includes(d.status));
}

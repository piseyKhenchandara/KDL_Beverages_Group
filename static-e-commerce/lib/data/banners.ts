import type { Banner } from "@/lib/types";
import { km } from "@/lib/i18n/km";

/** The two promo cards that sit under the hero, shown as a swipeable pair. */
export const promoBanners: Banner[] = [
  {
    id: "b1",
    label: km.promo.blackFridayLabel,
    title: km.promo.organicFoodsOrange,
    cta: km.promo.shopNow,
    href: "/shop?sale=1",
    tone: "orange",
    image: "/placeholders/promo-produce.svg",
  },
  {
    id: "b2",
    label: km.promo.blackFridayLabel,
    title: km.promo.organicFoodsBlue,
    cta: km.promo.shopNow,
    href: "/shop?category=vegetables",
    tone: "blue",
    image: "/placeholders/panel-vegetables.svg",
  },
];

/** Fixed end date for the "deal of the month" countdown. */
export const dealEndsAt = "2026-12-31T23:59:59+07:00";

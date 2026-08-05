import type { Banner } from "@/lib/types";
import { km } from "@/lib/i18n/km";

/** The two promo cards that sit under the hero, shown as a swipeable pair. */
export const promoBanners: Banner[] = [
  {
    id: "b1",
    label: km.promo.blackFridayLabel,
    title: km.promo.organicFoodsOrange,
    cta: km.promo.shopNow,
    href: "/shop?category=fruits",
    tone: "orange",
    image: "/banners/fruit/banner-fruit1.png",
  },
  {
    id: "b2",
    label: km.promo.blackFridayLabel,
    title: km.promo.organicFoodsBlue,
    cta: km.promo.shopNow,
    href: "/shop?category=pre-cut-packaged",
    tone: "blue",
    image: "/banners/meat/banner-meat2.png",
  },
];

/** Fixed end date for the "deal of the month" countdown. */
export const dealEndsAt = "2026-12-31T23:59:59+07:00";

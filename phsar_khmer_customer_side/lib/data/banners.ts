import type { Banner, Locale } from "@/lib/types";
import { km } from "@/lib/i18n/km";
import { en } from "@/lib/i18n/en";

/** The two promo cards that sit under the hero, shown as a swipeable pair. */
const bannerDefs = [
  {
    id: "b1",
    label: { km: km.promo.blackFridayLabel, en: en.promo.blackFridayLabel },
    title: { km: km.promo.organicFoodsOrange, en: en.promo.organicFoodsOrange },
    cta: { km: km.promo.shopNow, en: en.promo.shopNow },
    href: "/shop?category=fruits",
    tone: "orange" as const,
    image: "/banners/fruit/banner-fruit1.png",
  },
  {
    id: "b2",
    label: { km: km.promo.blackFridayLabel, en: en.promo.blackFridayLabel },
    title: { km: km.promo.organicFoodsBlue, en: en.promo.organicFoodsBlue },
    cta: { km: km.promo.shopNow, en: en.promo.shopNow },
    href: "/shop?category=pre-cut-packaged",
    tone: "blue" as const,
    image: "/banners/meat/banner-meat2.png",
  },
];

/** Returns the promo banners localized for the active locale. */
export function promoBanners(locale: Locale): Banner[] {
  return bannerDefs.map((b) => ({
    id: b.id,
    label: b.label[locale],
    title: b.title[locale],
    cta: b.cta[locale],
    href: b.href,
    tone: b.tone,
    image: b.image,
  }));
}

/** Fixed end date for the "deal of the month" countdown. */
export const dealEndsAt = "2026-12-31T23:59:59+07:00";

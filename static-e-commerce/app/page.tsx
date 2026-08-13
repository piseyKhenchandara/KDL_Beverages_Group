"use client";

import { notFound } from "next/navigation";
import { CategoryCircles } from "@/components/home/CategoryCircles";
import { DealOfTheMonth } from "@/components/home/DealOfTheMonth";
import { HeroBanner } from "@/components/home/HeroBanner";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { PromoBannerPair } from "@/components/home/PromoBannerPair";
import { PromoPanel } from "@/components/home/PromoPanel";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  bestSellers,
  cheapestInCategory,
  productBySlug,
  productsByCategory,
} from "@/lib/data/products";
import { useLocale } from "@/lib/locale-context";

export default function Home() {
  const { t } = useLocale();

  const deal = productBySlug.get("svay-keo-romiet");
  if (!deal) notFound();

  return (
    <div className="flex flex-col gap-8 md:gap-12">
      <HeroBanner />
      <CategoryCircles />

      <ProductCarousel
        title={t.sections.bestSeller}
        href="/shop"
        products={bestSellers()}
      />

      <PromoPanel
        tone="green"
        title={t.promo.leafyGreensPanelTitle}
        fromCents={cheapestInCategory("leafy-greens")}
        href="/shop?category=leafy-greens"
        image="/banners/herbs/organic-greens.jpg"
      />
      <ProductCarousel
        title={t.sections.leafyGreens}
        href="/shop?category=leafy-greens"
        products={productsByCategory("leafy-greens")}
      />

      <PromoPanel
        tone="green"
        title={t.promo.fruitsPanelTitle}
        fromCents={cheapestInCategory("fruits")}
        href="/shop?category=fruits"
        image="/banners/fruit/fresh-fruits.jpg"
      />
      <ProductCarousel
        title={t.sections.fruits}
        href="/shop?category=fruits"
        products={productsByCategory("fruits")}
      />

      <DealOfTheMonth product={deal} />

      <SiteFooter />
    </div>
  );
}

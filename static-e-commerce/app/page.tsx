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
import { km } from "@/lib/i18n/km";

export default function Home() {
  const deal = productBySlug.get("svay-keo-romiet");
  if (!deal) notFound();

  return (
    <div>
      <HeroBanner />
      <PromoBannerPair />
      <CategoryCircles />

      <ProductCarousel
        title={km.sections.bestSeller}
        href="/shop"
        products={bestSellers()}
      />

      <PromoPanel
        tone="green"
        title={km.promo.leafyGreensPanelTitle}
        fromCents={cheapestInCategory("leafy-greens")}
        href="/shop?category=leafy-greens"
        image="/banners/herbs/herb1.png"
      />
      <ProductCarousel
        title={km.sections.leafyGreens}
        href="/shop?category=leafy-greens"
        products={productsByCategory("leafy-greens")}
      />

      <PromoPanel
        tone="meat"
        title={km.promo.fruitsPanelTitle}
        fromCents={cheapestInCategory("fruits")}
        href="/shop?category=fruits"
        image="/banners/fruit/banner-fruit2.png"
      />
      <ProductCarousel
        title={km.sections.fruits}
        href="/shop?category=fruits"
        products={productsByCategory("fruits")}
      />

      <DealOfTheMonth product={deal} />

      <SiteFooter />
    </div>
  );
}

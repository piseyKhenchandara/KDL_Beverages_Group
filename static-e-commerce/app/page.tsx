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
        title={km.promo.vegetablePanelTitle}
        fromCents={cheapestInCategory("vegetables")}
        href="/shop?category=vegetables"
        image="/placeholders/panel-vegetables.svg"
      />
      <ProductCarousel
        title={km.sections.vegetables}
        href="/shop?category=vegetables"
        products={productsByCategory("vegetables")}
      />

      <PromoPanel
        tone="meat"
        title={km.promo.meatPanelTitle}
        fromCents={cheapestInCategory("meat")}
        href="/shop?category=meat"
        image="/placeholders/panel-meat.svg"
      />
      <ProductCarousel
        title={km.sections.meat}
        href="/shop?category=meat"
        products={productsByCategory("meat")}
      />

      <DealOfTheMonth product={deal} />

      <SiteFooter />
    </div>
  );
}

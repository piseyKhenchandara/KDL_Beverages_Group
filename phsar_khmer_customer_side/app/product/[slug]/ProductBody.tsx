"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { useParams } from "next/navigation";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { Accordion } from "@/components/product/Accordion";
import { ProductBuyPanel } from "@/components/product/ProductBuyPanel";
import { ProductGallery } from "@/components/product/ProductGallery";
import { Rating } from "@/components/ui/Rating";
import { ChevronRightIcon, TruckIcon } from "@/components/ui/icons";
import { categoryName } from "@/lib/data/categories";
import { productBySlug, relatedProducts } from "@/lib/data/products";
import { useLocale } from "@/lib/locale-context";

/** Client body — reads the locale and renders the localized product. */
export function ProductBody() {
  const { t, locale } = useLocale();
  const { slug } = useParams<{ slug: string }>();
  const product = productBySlug.get(slug!);
  if (!product) notFound();

  const related = relatedProducts(product.slug);

  return (
    // Extra bottom padding clears both the sticky buy bar and the tab bar.
    <article className="pb-40 md:pb-12">
      <nav
        aria-label={t.nav.back}
        className="flex items-center gap-1 px-4 py-2.5 text-xs text-ink-soft md:px-6 lg:px-8"
      >
        <Link href="/shop" className="hover:text-brand-dark">
          {t.shop.title}
        </Link>
        <ChevronRightIcon className="size-3.5" />
        <Link
          href={`/shop?category=${product.category}`}
          className="hover:text-brand-dark"
        >
          {categoryName(product.category, locale)}
        </Link>
      </nav>

      {/* Phone: stacked gallery + buy. Desktop: two-column PDP. */}
      <div className="md:grid md:grid-cols-2 md:gap-8 md:px-6 lg:gap-12 lg:px-8">
        <ProductGallery product={product} />

        <div className="md:pt-2">
          <div className="px-4 pt-4 md:px-0 md:pt-0">
            <h1 className="text-xl font-bold leading-snug md:text-2xl lg:text-3xl">
              {product.name[locale]}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <Rating value={product.rating} size="md" />
              <span className="text-xs text-ink-soft">
                {t.product.reviewCount(product.reviewCount)}
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-faint">
              {t.product.unit}: {product.unit[locale]}
            </p>
          </div>

          <div className="mt-4">
            <ProductBuyPanel product={product} />
          </div>

          <div className="mt-6 px-4 md:px-0">
            <Accordion title={t.product.description} defaultOpen>
              {product.description[locale]}
            </Accordion>

            <Accordion title={t.product.nutrition}>
              <dl className="divide-y divide-line">
                {product.nutrition.map((row) => (
                  <div key={row.label.en} className="flex justify-between py-2">
                    <dt>{row.label[locale]}</dt>
                    <dd className="font-medium text-ink">{row.value[locale]}</dd>
                  </div>
                ))}
              </dl>
            </Accordion>

            <Accordion title={t.product.delivery}>
              <p className="flex gap-2">
                <TruckIcon className="size-5 shrink-0 text-brand-dark" />
                {t.product.deliveryBody}
              </p>
            </Accordion>
          </div>
        </div>
      </div>

      <ProductCarousel
        title={t.sections.relatedProducts}
        href={`/shop?category=${product.category}`}
        products={related}
      />
    </article>
  );
}

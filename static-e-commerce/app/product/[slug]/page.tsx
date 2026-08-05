import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { Accordion } from "@/components/product/Accordion";
import { ProductBuyPanel } from "@/components/product/ProductBuyPanel";
import { ProductGallery } from "@/components/product/ProductGallery";
import { Rating } from "@/components/ui/Rating";
import { ChevronRightIcon, TruckIcon } from "@/components/ui/icons";
import { categoryName } from "@/lib/data/categories";
import { productBySlug, products, relatedProducts } from "@/lib/data/products";
import { km } from "@/lib/i18n/km";

/** Every product is prerendered — static export cannot resolve slugs at runtime. */
export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = productBySlug.get(slug);
  if (!product) return { title: km.product.notFoundTitle };
  return { title: product.name, description: product.description };
}

export default async function ProductPage({
  params,
}: PageProps<"/product/[slug]">) {
  // `params` is a Promise in Next 15+.
  const { slug } = await params;
  const product = productBySlug.get(slug);
  if (!product) notFound();

  const related = relatedProducts(product.slug);

  return (
    // Extra bottom padding clears both the sticky buy bar and the tab bar.
    <article className="pb-40 md:pb-12">
      <nav
        aria-label={km.nav.back}
        className="flex items-center gap-1 px-4 py-2.5 text-xs text-ink-soft md:px-6 lg:px-8"
      >
        <Link href="/shop" className="hover:text-brand-dark">
          {km.shop.title}
        </Link>
        <ChevronRightIcon className="size-3.5" />
        <Link
          href={`/shop?category=${product.category}`}
          className="hover:text-brand-dark"
        >
          {categoryName(product.category)}
        </Link>
      </nav>

      {/* Phone: stacked gallery + buy. Desktop: two-column PDP. */}
      <div className="md:grid md:grid-cols-2 md:gap-8 md:px-6 lg:gap-12 lg:px-8">
        <ProductGallery product={product} />

        <div className="md:pt-2">
          <div className="px-4 pt-4 md:px-0 md:pt-0">
            <h1 className="text-xl font-bold leading-snug md:text-2xl lg:text-3xl">
              {product.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <Rating value={product.rating} size="md" />
              <span className="text-xs text-ink-soft">
                {km.product.reviewCount(product.reviewCount)}
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-faint">
              {km.product.unit}: {product.unit}
            </p>
          </div>

          <div className="mt-4">
            <ProductBuyPanel product={product} />
          </div>

          <div className="mt-6 px-4 md:px-0">
            <Accordion title={km.product.description} defaultOpen>
              {product.description}
            </Accordion>

            <Accordion title={km.product.nutrition}>
              <dl className="divide-y divide-line">
                {product.nutrition.map((row) => (
                  <div key={row.label} className="flex justify-between py-2">
                    <dt>{row.label}</dt>
                    <dd className="font-medium text-ink">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </Accordion>

            <Accordion title={km.product.delivery}>
              <p className="flex gap-2">
                <TruckIcon className="size-5 shrink-0 text-brand-dark" />
                {km.product.deliveryBody}
              </p>
            </Accordion>
          </div>
        </div>
      </div>

      <ProductCarousel
        title={km.sections.relatedProducts}
        href={`/shop?category=${product.category}`}
        products={related}
      />
    </article>
  );
}

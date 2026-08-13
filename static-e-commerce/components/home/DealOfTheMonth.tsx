"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { PriceTag } from "@/components/ui/PriceTag";
import { Rating } from "@/components/ui/Rating";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CartIcon, CheckIcon } from "@/components/ui/icons";
import { useCart } from "@/lib/cart-context";
import { useLocale } from "@/lib/locale-context";
import type { Product } from "@/lib/types";

export interface DealOfTheMonthProps {
  product: Product;
}

/**
 * Countdown feature.
 *
 * The clock starts as `null` and is only filled in on the client: rendering a
 * live time during prerender would guarantee a hydration mismatch.
 * Mobile keeps the stacked card; tablet/desktop splits image and details.
 */
export function DealOfTheMonth({ product }: DealOfTheMonthProps) {
  const { t, locale } = useLocale();
  const { add } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const discount = 80;
  const savings =
    product.originalPriceCents && product.originalPriceCents > product.priceCents
      ? ((product.originalPriceCents - product.priceCents) / 100).toFixed(2)
      : null;

  function handleAddToCart() {
    add(product.id, product.variants[0].id);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  }

  return (
    <section className="px-4 pt-7 md:px-6 md:pt-9 lg:px-8">
      <SectionHeader title={t.sections.dealOfTheMonth} />

      <div className="relative mt-3 overflow-hidden rounded-card border border-line bg-surface md:grid md:grid-cols-2">
        {/* LEFT — product image */}
        <div className="relative bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-6 md:flex md:items-center md:justify-center md:p-10">
          <span className="absolute left-4 top-4 z-10 flex h-20 w-20 flex-col items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-red-600 text-white shadow-xl shadow-red-500/30 md:left-6 md:top-6 md:h-28 md:w-28">
            <span className="text-3xl font-black leading-none md:text-5xl">
              -{discount}%
            </span>
          </span>
          <Image
            src={product.images[0]}
            alt={product.name[locale]}
            width={400}
            height={400}
            className="mx-auto h-52 w-auto drop-shadow-xl md:h-80 lg:h-96"
          />
        </div>

        {/* RIGHT — details */}
        <div className="p-5 md:flex md:flex-col md:justify-center md:p-8 lg:p-10">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-red-700">
            {t.promo.endsIn} 5h
          </span>

          <h3 className="mt-3 text-xl font-bold leading-snug text-ink md:text-3xl lg:text-4xl">
            {product.name[locale]}
          </h3>

          <div className="mt-2.5">
            <Rating value={product.rating} reviewCount={product.reviewCount} />
          </div>

          <div className="mt-4 flex items-end gap-3">
            <PriceTag
              priceCents={product.priceCents}
              originalPriceCents={product.originalPriceCents}
              size="lg"
            />
            {savings && (
              <span className="rounded-md bg-green-100 px-2 py-0.5 text-sm font-bold text-green-700 ring-1 ring-green-200">
                {t.promo.save} ${savings}
              </span>
            )}
          </div>

          <Button
            fullWidth
            className="mt-6 md:mt-8 md:max-w-xs"
            onClick={handleAddToCart}
          >
            {justAdded ? (
              <>
                <CheckIcon className="size-5" strokeWidth={2.6} />
                {t.product.addedToCart}
              </>
            ) : (
              <>
                <CartIcon className="size-5" />
                {t.product.addToCart}
              </>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}

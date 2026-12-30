"use client";

import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";
import { discountPercent } from "@/lib/format";
import { useLocale } from "@/lib/locale-context";
import { useSnapIndex } from "@/lib/use-snap-index";
import type { Product } from "@/lib/types";

export interface ProductGalleryProps {
  product: Product;
}

/** Swipeable image rail with thumbnail navigation. */
export function ProductGallery({ product }: ProductGalleryProps) {
  const { t, locale } = useLocale();
  const { railRef, index, scrollToIndex } = useSnapIndex<HTMLUListElement>(
    product.images.length,
  );
  const percentOff = discountPercent(product.priceCents, product.originalPriceCents);

  return (
    <section aria-label={t.product.gallery} className="relative">
      <ul
        ref={railRef}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto bg-surface-muted"
      >
        {product.images.map((image, i) => (
          <li key={image} className="w-full shrink-0 snap-center">
            <Image
              src={image}
              alt={i === 0 ? product.name[locale] : `${product.name[locale]} ${i + 1}`}
              width={400}
              height={400}
              priority={i === 0}
              className="mx-auto aspect-square w-full max-w-[320px] object-contain p-6 md:max-w-none md:p-8"
            />
          </li>
        ))}
      </ul>

      <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
        {percentOff !== null && <Badge tone="sale">-{percentOff}%</Badge>}
        {product.isNew && <Badge>{t.product.newBadge}</Badge>}
        {!product.inStock && <Badge tone="dark">{t.product.outOfStock}</Badge>}
      </div>

      {product.images.length > 1 && (
        <ul className="flex justify-center gap-2 py-3">
          {product.images.map((image, i) => (
            <li key={image}>
              <button
                type="button"
                onClick={() => scrollToIndex(i)}
                aria-label={t.product.goToImage(i + 1)}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "grid size-12 place-items-center overflow-hidden rounded-lg border-2 bg-surface-muted transition-colors",
                  i === index ? "border-brand-dark" : "border-line",
                )}
              >
                <Image
                  src={image}
                  alt=""
                  width={48}
                  height={48}
                  className="size-10 object-contain"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

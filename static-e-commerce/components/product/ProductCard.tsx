import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { PriceTag } from "@/components/ui/PriceTag";
import { Rating } from "@/components/ui/Rating";
import { categoryName } from "@/lib/data/categories";
import { cn } from "@/lib/cn";
import { discountPercent } from "@/lib/format";
import { useLocale } from "@/lib/locale-context";
import type { Product } from "@/lib/types";
import { QuickAddButton } from "./QuickAddButton";

export interface ProductCardProps {
  product: Product;
  className?: string;
}

/**
 * Catalogue card used by the home carousels and the shop grid.
 *
 * The quick-add control is a sibling of the link rather than a child, since a
 * button nested inside an anchor is invalid and breaks keyboard use.
 */
export function ProductCard({ product, className }: ProductCardProps) {
  const { t, locale } = useLocale();
  const percentOff = discountPercent(product.priceCents, product.originalPriceCents);

  return (
    <div
      className={cn(
        "relative flex h-full flex-col rounded-card border border-line bg-surface p-2.5 transition-shadow hover:shadow-card",
        className,
      )}
    >
      <Link href={`/product/${product.slug}`} className="flex flex-1 flex-col">
        <div className="relative overflow-hidden rounded-lg bg-surface-muted">
          <Image
            src={product.images[0]}
            alt={product.name[locale]}
            width={200}
            height={200}
            className={cn(
              "aspect-square w-full object-contain p-2",
              !product.inStock && "opacity-45 saturate-50",
            )}
          />

          <div className="absolute left-1.5 top-1.5 flex flex-col items-start gap-1">
            {percentOff !== null && <Badge tone="sale">-{percentOff}%</Badge>}
            {product.isNew && <Badge>{t.product.newBadge}</Badge>}
          </div>

          {!product.inStock && (
            <span className="absolute inset-x-1.5 bottom-1.5 rounded-md bg-ink/80 py-1 text-center text-[0.7rem] font-semibold text-white">
              {t.product.outOfStock}
            </span>
          )}
        </div>

        <p className="mt-2 text-[0.65rem] font-medium text-ink-faint">
          {categoryName(product.category, locale)}
        </p>
        {/* min-h reserves two lines on every card so the price rows line up and
            short titles do not leave a large gap. */}
        <h3 className="mt-0.5 line-clamp-2 min-h-[2.7em] text-[0.8rem] font-semibold leading-snug">
          {product.name[locale]}
        </h3>
        <div className="mt-1">
          <Rating value={product.rating} />
        </div>

        {/* Pushes the price row to the bottom so cards in a row stay aligned. */}
        <div className="mt-auto pt-2">
          <PriceTag
            priceCents={product.priceCents}
            originalPriceCents={product.originalPriceCents}
          />
        </div>
      </Link>

      <QuickAddButton product={product} className="absolute bottom-2.5 right-2.5" />
    </div>
  );
}

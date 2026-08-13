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

const QUALITY_RATING_THRESHOLD = 4.5;

/**
 * Catalogue card used by the home carousels and the shop grid.
 *
 * The quick-add control is a sibling of the link rather than a child, since a
 * button nested inside an anchor is invalid and breaks keyboard use.
 */
export function ProductCard({ product, className }: ProductCardProps) {
  const { t, locale } = useLocale();
  const percentOff = discountPercent(product.priceCents, product.originalPriceCents);
  const isTopRated = product.rating >= QUALITY_RATING_THRESHOLD;

  return (
    <div
      className={cn(
        "relative flex h-full flex-col rounded-card border border-ink/10 bg-white transition-shadow hover:shadow-card",
        className,
      )}
    >
      <Link href={`/product/${product.slug}`} className="flex flex-1 flex-col">
        <div className="relative h-40 w-full overflow-hidden rounded-t-card">
          <Image
            src={product.images[0]}
            alt={product.name[locale]}
            fill
            className={cn(
              "object-contain p-2",
              !product.inStock && "opacity-45 saturate-50",
            )}
          />

          <div className="absolute left-1.5 top-1.5 flex flex-col items-start gap-1">
            {percentOff !== null && (
              <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[0.65rem] font-bold leading-none text-white shadow-sm">
                -{percentOff}%
              </span>
            )}
            {product.isNew && <Badge>{t.product.newBadge}</Badge>}
            {isTopRated && (
              <span className="flex items-center gap-0.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[0.6rem] font-bold leading-none text-ink shadow-sm">
                ★ {t.product.topRatedBadge}
              </span>
            )}
          </div>

          {/* Full-image scrim + centered pill reads clearly at a glance,
              instead of a thin strip easily missed at the bottom. */}
          {!product.inStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/25">
              <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[0.65rem] font-semibold text-ink shadow-md">
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-3 w-3 flex-none text-ink-faint"
                  aria-hidden="true"
                >
                  <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M5.5 5.5l9 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                {t.product.outOfStock}
              </span>
            </div>
          )}
        </div>

        <div className="px-3 pb-3">
          <p className="mt-2 text-[0.6rem] font-medium leading-tight text-ink-faint">
            {categoryName(product.category, locale)}
          </p>
          <h3 className="mt-0.5 line-clamp-2 min-h-[2em] text-[0.75rem] font-medium leading-tight">
            {product.name[locale]}
          </h3>
          <div className="mt-1">
            <Rating value={product.rating} />
          </div>

          <div className="mt-auto pt-2">
            <PriceTag
              priceCents={product.priceCents}
              originalPriceCents={product.originalPriceCents}
            />
          </div>
        </div>
      </Link>

      <QuickAddButton
        product={product}
        disabled={!product.inStock}
        className={cn(
          "absolute bottom-2.5 right-2.5",
          !product.inStock && "pointer-events-none opacity-40",
        )}
      />
    </div>
  );
}
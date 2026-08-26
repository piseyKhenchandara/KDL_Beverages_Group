"use client";

import { CheckIcon, PlusIcon } from "@/components/ui/icons";
import { useCart } from "@/lib/cart-context";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import type { Product } from "@/lib/types";

export interface QuickAddButtonProps {
  product: Product;
  className?: string;
}

/**
 * Adds the product's first (cheapest) variant to the cart straight from a card,
 * then briefly confirms. Small client island so `ProductCard` itself can stay a
 * server component.
 */
export function QuickAddButton({ product, className }: QuickAddButtonProps) {
  const { t, locale } = useLocale();
  const { lines, add } = useCart();
  const isInCart = lines.some((line) => line.productId === product.id);

  if (!product.inStock) return null;

  return (
    <button
      type="button"
      aria-label={
        isInCart
          ? `${t.product.addedToCart}: ${product.name[locale]}`
          : `${t.product.addToCart}: ${product.name[locale]}`
      }
      onClick={() => {
        add(product.id, product.variants[0].id);
      }}
      className={cn(
        "grid size-9 place-items-center rounded-full transition-colors",
        isInCart
          ? "bg-green-700 text-white"
          : "bg-green-600 text-white hover:bg-green-700",
        className,
      )}
    >
      {isInCart ? (
        <CheckIcon className="size-4.5" strokeWidth={2.6} />
      ) : (
        <PlusIcon className="size-4.5" strokeWidth={2.4} />
      )}
    </button>
  );
}

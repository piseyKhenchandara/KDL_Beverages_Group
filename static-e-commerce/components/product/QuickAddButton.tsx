"use client";

import { useEffect, useState } from "react";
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
  const { add } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1400);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  if (!product.inStock) return null;

  return (
    <button
      type="button"
      aria-label={`${t.product.addToCart}: ${product.name[locale]}`}
      onClick={() => {
        add(product.id, product.variants[0].id);
        setJustAdded(true);
      }}
      className={cn(
        "grid size-9 place-items-center rounded-full transition-colors",
        justAdded
          ? "bg-brand-dark text-white"
          : "bg-mint text-brand-deep hover:bg-brand-dark hover:text-white",
        className,
      )}
    >
      {justAdded ? (
        <CheckIcon className="size-4.5" strokeWidth={2.6} />
      ) : (
        <PlusIcon className="size-4.5" strokeWidth={2.4} />
      )}
    </button>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { PriceTag } from "@/components/ui/PriceTag";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Button } from "@/components/ui/Button";
import { CartIcon, CheckIcon } from "@/components/ui/icons";
import { useCart } from "@/lib/cart-context";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { useLocale } from "@/lib/locale-context";
import { useMdUp } from "@/lib/use-md-up";
import type { Product } from "@/lib/types";

export interface ProductBuyPanelProps {
  product: Product;
}

/**
 * Variant choice, quantity and add-to-cart action.
 */
export function ProductBuyPanel({ product }: ProductBuyPanelProps) {
  const { t, locale } = useLocale();
  const { add } = useCart();
  const isMdUp = useMdUp();
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const variant =
    product.variants.find((v) => v.id === variantId) ?? product.variants[0];

  const totalPriceCents = variant.priceCents * quantity;

  function handleAddToCart() {
    if (!product.inStock) return;
    add(product.id, variant.id, quantity);
    setAdded(true);
  }

  function handleVariantChange(id: string) {
    setVariantId(id);
    setAdded(false);
  }

  function handleQuantityChange(q: number) {
    setQuantity(q);
    setAdded(false);
  }

  const addControl = (
    <div className="flex items-center gap-2">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-dark text-white">
        <CheckIcon className="size-5" strokeWidth={2.6} />
      </span>
      <p className="text-sm font-semibold">{t.product.addedToCart}</p>
      <Link
        href="/cart"
        className="ml-auto text-sm font-semibold text-brand-dark underline"
      >
        {t.product.viewCart}
      </Link>
    </div>
  );

  return (
    <>
      <div className={isMdUp ? "" : "px-4"}>
        <div className="flex flex-wrap items-baseline gap-3">
          <PriceTag
            priceCents={variant.priceCents}
            originalPriceCents={variant.originalPriceCents}
            size="lg"
          />
          {quantity > 1 && (
            <span className="text-sm font-semibold text-ink-soft">
              ({quantity} × {formatUsd(variant.priceCents)} = <span>{formatUsd(totalPriceCents)}</span>)
            </span>
          )}
        </div>

        {product.variants.length > 1 && (
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">{t.product.size}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.variants.map((option) => {
                const selected = option.id === variant.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleVariantChange(option.id)}
                    className={cn(
                      "min-h-11 rounded-pill border px-4 text-sm font-medium transition-colors",
                      selected
                        ? "border-brand-dark bg-mint text-brand-deep font-semibold"
                        : "border-line-strong bg-surface text-ink hover:border-brand-dark",
                    )}
                  >
                    {option.label[locale]}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold">{t.product.quantity}</span>
          <QuantityStepper value={quantity} onChange={handleQuantityChange} />

          <Button
            className="ml-1 shrink-0"
            disabled={!product.inStock}
            onClick={handleAddToCart}
          >
            {product.inStock ? (
              <>
                <CartIcon className="size-5" />
                {t.product.addToCart}
              </>
            ) : (
              t.product.outOfStock
            )}
          </Button>

          <span
            className={cn(
              "ml-auto text-xs font-medium",
              product.inStock ? "text-brand-dark" : "text-price",
            )}
          >
            {product.inStock ? t.product.inStock : t.product.outOfStock}
          </span>
        </div>

        {added && (
          <div className="mt-3 flex items-center justify-between rounded-lg bg-mint/70 p-3 text-sm text-brand-deep">
            <span className="flex items-center gap-2 font-medium">
              <CheckIcon className="size-4.5 text-brand-dark" strokeWidth={2.6} />
              {t.product.addedToCart}
            </span>
            <Link href="/cart" className="font-semibold text-brand-dark underline">
              {t.product.viewCart}
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

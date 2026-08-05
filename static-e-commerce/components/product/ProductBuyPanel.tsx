"use client";

import Link from "next/link";
import { useState } from "react";
import { PriceTag } from "@/components/ui/PriceTag";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Button } from "@/components/ui/Button";
import { CartIcon, CheckIcon } from "@/components/ui/icons";
import { useCart } from "@/lib/cart-context";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import { useMdUp } from "@/lib/use-md-up";
import type { Product } from "@/lib/types";

export interface ProductBuyPanelProps {
  product: Product;
}

/**
 * Variant choice, quantity and the sticky add-to-cart bar.
 *
 * These three are one component because they share state: the chosen variant
 * drives the displayed price and what the bar adds. Phone keeps a fixed bar;
 * tablet/desktop mounts the control in-flow so there is only one button.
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

  const addControl = added ? (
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
  ) : (
    <div className="flex items-center gap-3">
      {!isMdUp && (
        <div className="min-w-0">
          <p className="truncate text-[0.7rem] text-ink-soft">{variant.label[locale]}</p>
          <PriceTag
            priceCents={variant.priceCents * quantity}
            size="md"
            className="leading-none"
          />
        </div>
      )}
      <Button
        className={isMdUp ? "w-full" : "ml-auto flex-1"}
        disabled={!product.inStock}
        onClick={() => {
          add(product.id, variant.id, quantity);
          setAdded(true);
        }}
      >
        <CartIcon className="size-5" />
        {product.inStock ? t.product.addToCart : t.product.outOfStock}
      </Button>
    </div>
  );

  return (
    <>
      <div className={isMdUp ? "" : "px-4"}>
        <PriceTag
          priceCents={variant.priceCents}
          originalPriceCents={variant.originalPriceCents}
          size="lg"
        />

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
                    onClick={() => {
                      setVariantId(option.id);
                      setAdded(false);
                    }}
                    className={cn(
                      "min-h-11 rounded-pill border px-4 text-sm font-medium transition-colors",
                      selected
                        ? "border-brand-dark bg-mint text-brand-deep"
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

        <div className="mt-4 flex items-center gap-3">
          <span className="text-sm font-semibold">{t.product.quantity}</span>
          <QuantityStepper value={quantity} onChange={setQuantity} />
          <span
            className={cn(
              "ml-auto text-xs font-medium",
              product.inStock ? "text-brand-dark" : "text-price",
            )}
          >
            {product.inStock ? t.product.inStock : t.product.outOfStock}
          </span>
        </div>

        {isMdUp && <div className="mt-6">{addControl}</div>}
      </div>

      {!isMdUp && (
        <div className="fixed-shell-bar border-t border-line bg-surface/95 px-4 pt-3 shadow-bar backdrop-blur-sm pb-tabbar">
          {addControl}
        </div>
      )}
    </>
  );
}

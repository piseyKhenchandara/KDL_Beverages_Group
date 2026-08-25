"use client";

import Image from "next/image";
import Link from "next/link";
import { IconButton } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { TrashIcon } from "@/components/ui/icons";
import type { CartLineDetail } from "@/lib/cart-context";
import { useLocale } from "@/lib/locale-context";
import { formatUsd } from "@/lib/format";

export interface CartLineRowProps {
  line: CartLineDetail;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

/** One cart row: thumbnail, name, variant, stepper, line total and remove. */
export function CartLineRow({
  line,
  onQuantityChange,
  onRemove,
}: CartLineRowProps) {
  const { t, locale } = useLocale();
  const { product, variant, quantity } = line;

  return (
    <li className="flex gap-3 border-b border-line py-3.5">
      <Link
        href={`/product/${product.slug}`}
        className="shrink-0 rounded-lg p-1 transition-opacity hover:opacity-80"
      >
        <Image
          src={product.images[0]}
          alt={product.name[locale]}
          width={64}
          height={64}
          className="size-14 rounded-md object-contain bg-surface-muted p-1"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/product/${product.slug}`}
            className="min-w-0 flex-1 transition-colors hover:text-brand-dark"
          >
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
              {product.name[locale]}
            </h3>
          </Link>
          <IconButton
            label={t.cart.removeLine(product.name[locale])}
            tone="plain"
            onClick={onRemove}
            className="-mr-1.5 -mt-1.5 size-8 text-ink-faint hover:text-price"
          >
            <TrashIcon className="size-4.5" />
          </IconButton>
        </div>

        {/* Selected Package Size / Variant Badge & Unit Price */}
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-brand-deep">
            {variant.label[locale]}
          </span>
          <span className="text-xs text-ink-soft">
            {formatUsd(variant.priceCents)} {t.cart.each ? `/ ${t.cart.each}` : ""}
          </span>
        </div>

        {/* Quantity Stepper and Line Total */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <QuantityStepper
              value={quantity}
              onChange={onQuantityChange}
              size="sm"
            />
            {quantity > 1 && (
              <span className="text-xs text-ink-soft">
                {quantity} × {formatUsd(variant.priceCents)}
              </span>
            )}
          </div>
          <span className="shrink-0 text-sm font-bold text-green-600">
            {formatUsd(line.totalCents)}
          </span>
        </div>
      </div>
    </li>
  );
}

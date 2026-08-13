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
    <li className="flex gap-3 border-b border-line py-3">
      <Link
        href={`/product/${product.slug}`}
        className="shrink-0 rounded-lg p-1"
      >
        <Image
          src={product.images[0]}
          alt={product.name[locale]}
          width={56}
          height={56}
          className="size-12 rounded-md object-contain"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
              {product.name[locale]}
            </h3>
          </div>
          <IconButton
            label={t.cart.removeLine(product.name[locale])}
            tone="plain"
            onClick={onRemove}
            className="-mr-2 -mt-2 size-9 text-ink-faint hover:text-price"
          >
            <TrashIcon className="size-4.5" />
          </IconButton>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <QuantityStepper
              value={quantity}
              onChange={onQuantityChange}
              size="sm"
            />
            <span className="text-xs text-ink-soft">{variant.label[locale].replace(/^\d+\s*/, "")}</span>
          </div>
          <span className="shrink-0 text-sm font-bold text-green-600">
            {formatUsd(line.totalCents)}
          </span>
        </div>
      </div>
    </li>
  );
}

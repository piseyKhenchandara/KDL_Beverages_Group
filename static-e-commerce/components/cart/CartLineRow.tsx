"use client";

import Image from "next/image";
import Link from "next/link";
import { IconButton } from "@/components/ui/Button";
import { PriceTag } from "@/components/ui/PriceTag";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { TrashIcon } from "@/components/ui/icons";
import type { CartLineDetail } from "@/lib/cart-context";
import { useLocale } from "@/lib/locale-context";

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
        className="shrink-0 rounded-lg bg-surface-muted"
      >
        <Image
          src={product.images[0]}
          alt={product.name[locale]}
          width={72}
          height={72}
          className="size-[72px] object-contain p-1.5"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <Link href={`/product/${product.slug}`} className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
              {product.name[locale]}
            </h3>
          </Link>
          <IconButton
            label={t.cart.removeLine(product.name[locale])}
            tone="plain"
            onClick={onRemove}
            className="-mr-2 -mt-2 size-9 text-ink-faint hover:text-price"
          >
            <TrashIcon className="size-4.5" />
          </IconButton>
        </div>

        <p className="mt-0.5 text-xs text-ink-soft">{variant.label[locale]}</p>

        <div className="mt-2 flex items-center justify-between gap-2">
          <QuantityStepper
            value={quantity}
            onChange={onQuantityChange}
            size="sm"
          />
          <PriceTag priceCents={line.totalCents} size="md" />
        </div>
      </div>
    </li>
  );
}

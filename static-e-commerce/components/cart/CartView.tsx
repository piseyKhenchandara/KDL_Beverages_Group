"use client";

import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { useCart } from "@/lib/cart-context";
import { km } from "@/lib/i18n/km";
import { CartLineRow } from "./CartLineRow";
import { OrderSummary } from "./OrderSummary";
import { PromoCodeInput } from "./PromoCodeInput";

/** Cart screen. Reads and mutates the in-memory mock cart. */
export function CartView() {
  const { lines, itemCount, totals, promo, setPromo, setQuantity, remove } =
    useCart();

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 py-16 text-center">
        <Image
          src="/placeholders/empty-cart.svg"
          alt=""
          width={400}
          height={340}
          className="w-44 opacity-70"
        />
        <h1 className="mt-5 text-lg font-bold">{km.cart.emptyTitle}</h1>
        <p className="mt-1.5 max-w-[16rem] text-sm text-ink-soft">
          {km.cart.emptyBody}
        </p>
        <ButtonLink href="/shop" className="mt-6">
          {km.cart.continueShopping}
        </ButtonLink>
      </div>
    );
  }

  return (
    // Bottom padding clears the sticky checkout bar plus the tab bar.
    <div className="pb-44">
      <div className="flex items-baseline justify-between gap-3 px-4 pt-4">
        <h1 className="text-lg font-bold">{km.cart.title}</h1>
        <p className="text-xs text-ink-soft">{km.cart.itemCount(itemCount)}</p>
      </div>

      <p className="mt-1 px-4 text-[0.7rem] text-ink-faint">
        {km.cart.mockNotice}
      </p>

      {/* Heading so the h1 -> h3 line titles do not skip a level. */}
      <h2 className="sr-only">{km.cart.linesRegion}</h2>
      <ul className="mt-2 px-4">
        {lines.map((line) => (
          <CartLineRow
            key={`${line.productId}-${line.variantId}`}
            line={line}
            onQuantityChange={(quantity) =>
              setQuantity(line.productId, line.variantId, quantity)
            }
            onRemove={() => remove(line.productId, line.variantId)}
          />
        ))}
      </ul>

      <div className="mt-5 px-4">
        <PromoCodeInput applied={promo} onApply={setPromo} />
      </div>

      <div className="mt-5 px-4">
        <div className="rounded-card border border-line bg-surface p-4">
          <OrderSummary totals={totals} />
        </div>
      </div>

      <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-[520px] -translate-x-1/2 border-t border-line bg-surface/95 px-4 pt-3 shadow-bar backdrop-blur-sm pb-tabbar">
        <ButtonLink href="/checkout" fullWidth>
          {km.cart.checkout}
          <ArrowRightIcon className="size-4" strokeWidth={2.2} />
        </ButtonLink>
      </div>
    </div>
  );
}

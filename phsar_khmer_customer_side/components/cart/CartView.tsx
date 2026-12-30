"use client";

import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon, CloseIcon } from "@/components/ui/icons";
import { useCart } from "@/lib/cart-context";
import { useLocale } from "@/lib/locale-context";
import { useMdUp } from "@/lib/use-md-up";
import { CartLineRow } from "./CartLineRow";
import { OrderSummary } from "./OrderSummary";
import { PromoCodeInput } from "./PromoCodeInput";
import { Stepper } from "../checkout/Stepper";

/** Cart screen. Reads and mutates the in-memory mock cart. */
export function CartView() {
  const { t } = useLocale();
  const { lines, itemCount, totals, promo, setPromo, setQuantity, remove } =
    useCart();
  const isMdUp = useMdUp();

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
        <h1 className="mt-5 text-lg font-bold">{t.cart.emptyTitle}</h1>
        <p className="mt-1.5 max-w-[16rem] text-sm text-ink-soft">
          {t.cart.emptyBody}
        </p>
        <ButtonLink href="/shop" className="mt-6">
          {t.cart.continueShopping}
        </ButtonLink>
      </div>
    );
  }

  const checkoutCta = (
    <ButtonLink href="/checkout" fullWidth>
      {t.cart.checkout}
      <ArrowRightIcon className="size-4" strokeWidth={2.2} />
    </ButtonLink>
  );

  return (
    // Bottom padding clears the sticky checkout bar plus the tab bar on phone.
    <div className={isMdUp ? "pb-10" : "pb-44"}>
      {/* Close button — top left */}
      <div className="px-4 pt-4 md:px-6 lg:px-8">
        <Link
          href="/"
          aria-label={t.nav.close}
          title={t.nav.close}
          className="-ml-1.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-muted"
        >
          <CloseIcon className="size-5" />
        </Link>
      </div>

      {/* Step indicator */}
      <div className="px-4 pt-2 md:px-6 lg:px-8">
        <Stepper current={0} labels={[t.nav.cart, t.checkout.title, t.checkout.success.title]} />
      </div>

      <div className="flex items-baseline justify-between gap-3 px-4 pt-4 md:px-6 lg:px-8">
        <h1 className="text-lg font-bold md:text-xl">{t.cart.title}</h1>
        <p className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-brand-dark md:text-sm">
          {t.cart.itemCount(itemCount)}
        </p>
      </div>

      <p className="mt-1 px-4 text-[0.7rem] text-ink-faint md:px-6 lg:px-8">
        {t.cart.mockNotice}
      </p>

      <div className="md:mt-4 md:grid md:grid-cols-[minmax(0,1fr)_20rem] md:items-start md:gap-6 md:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8 lg:px-8">
        <div>
          {/* Heading so the h1 -> h3 line titles do not skip a level. */}
          <h2 className="sr-only">{t.cart.linesRegion}</h2>
          <ul aria-label={t.cart.linesRegion} className="mt-2 px-4 md:mt-0 md:px-0 divide-y divide-line">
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

          <div className="mt-5 px-4 md:px-0">
            <PromoCodeInput applied={promo} onApply={setPromo} />
          </div>
        </div>

        <div className="mt-5 px-4 md:sticky md:top-24 md:mt-0 md:px-0">
          <div className="rounded-card border border-line bg-surface p-4">
            <OrderSummary totals={totals} />
            {isMdUp && <div className="mt-4">{checkoutCta}</div>}
          </div>
        </div>
      </div>

      {!isMdUp && (
        <div className="fixed-shell-bar border-t border-line bg-surface/95 px-4 pt-3 shadow-bar backdrop-blur-sm pb-tabbar">
          {checkoutCta}
        </div>
      )}
    </div>
  );
}

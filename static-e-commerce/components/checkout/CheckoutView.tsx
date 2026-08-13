"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  CloseIcon,
  PlusIcon,
} from "@/components/ui/icons";
import { useCart } from "@/lib/cart-context";
import { useLocale } from "@/lib/locale-context";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { Stepper } from "./Stepper";

/** Checkout step 2: delivery method + order review. */
export function CheckoutView() {
  const { t, locale } = useLocale();
  const { lines, itemCount, totals } = useCart();

  const [method, setMethod] = useState<"delivery" | "pickup">("delivery");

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

  const totalCents = method === "delivery" ? totals.totalCents : totals.subtotalCents;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 pt-4 md:px-6 lg:px-8">
        <Link
          href="/cart"
          aria-label={t.nav.close}
          title={t.nav.close}
          className="-ml-1.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-muted"
        >
          <CloseIcon className="size-5" />
        </Link>
        <h1 className="text-lg font-bold md:text-xl">{t.checkout.title}</h1>
      </div>

      {/* Stepper */}
      <div className="px-4 pt-4 md:px-6 lg:px-8">
        <Stepper current={1} labels={[t.nav.cart, t.checkout.title, t.checkout.success.title]} />
      </div>

      {/* Content */}
      <div className="mt-4 px-4 pb-4 md:px-6 lg:px-8">
        <div className="space-y-4">
          {/* Delivery method card */}
          <section className="rounded-card border border-line bg-surface p-4">
            <h2 className="text-sm font-semibold">{t.checkout.deliveryMethodLabel}</h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMethod("delivery")}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-card border p-4 transition-colors",
                  method === "delivery"
                    ? "border-brand-dark bg-mint"
                    : "border-line bg-surface",
                )}
              >
                <Image
                  src="/delivery.png"
                  alt=""
                  width={40}
                  height={40}
                  className="size-10"
                />
                <span
                  className={cn(
                    "text-sm font-medium",
                    method === "delivery" ? "text-brand-dark" : "text-ink-soft",
                  )}
                >
                  {t.checkout.delivery}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMethod("pickup")}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-card border p-4 transition-colors",
                  method === "pickup"
                    ? "border-brand-dark bg-mint"
                    : "border-line bg-surface",
                )}
              >
                <Image
                  src="/pickup.png"
                  alt=""
                  width={40}
                  height={40}
                  className="size-10"
                />
                <span
                  className={cn(
                    "text-sm font-medium",
                    method === "pickup" ? "text-brand-dark" : "text-ink-soft",
                  )}
                >
                  {t.checkout.pickup}
                </span>
              </button>
            </div>
          </section>

          {/* Order items card */}
          <section className="rounded-card border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="text-sm font-semibold">{t.checkout.itemsCount(itemCount)}</h2>
            </div>
            <ul className="divide-y divide-line">
              {lines.map((line) => (
                <li
                  key={`${line.productId}-${line.variantId}`}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <Image
                    src={line.product.images[0]}
                    alt=""
                    width={48}
                    height={48}
                    className="size-12 shrink-0 rounded bg-surface-muted object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium">
                      {line.product.name[locale]}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {line.variant.label[locale]} × {line.quantity}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-green-600">
                    ${((line.variant.priceCents * line.quantity) / 100).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href="/shop"
              className="flex items-center gap-2 border-t border-line px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-muted"
            >
              <PlusIcon className="size-4" strokeWidth={2.4} />
              {t.cart.addMore}
            </Link>
          </section>

          {/* Pricing breakdown card */}
          <section className="rounded-card border border-line bg-surface p-4">
            <dl className="space-y-2 text-sm">
              {method === "delivery" && (
                <>
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">{t.checkout.subtotal}</dt>
                    <dd className="font-medium">{formatUsd(totals.subtotalCents)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">{t.checkout.deliveryFee}</dt>
                    <dd className="font-medium">
                      {totals.deliveryCents === 0 ? (
                        <span className="text-brand-dark">{t.cart.free}</span>
                      ) : (
                        formatUsd(totals.deliveryCents)
                      )}
                    </dd>
                  </div>
                </>
              )}
              <div className="flex justify-between border-t border-line pt-2 text-base">
                <dt className="font-semibold">{t.cart.total}</dt>
                <dd className="font-bold text-green-600">{formatUsd(totalCents)}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <div className="h-28" />

     {/* Fixed bottom bar — total + Continue */}
<div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center border-t border-line bg-surface/95 shadow-[0_-4px_16px_rgba(37,61,78,0.08)] backdrop-blur-md">
  <div className="w-full max-w-[979px] px-4 pt-3 pb-5 md:px-6 lg:px-8">
    {/* Row 1: total */}
    <div className="flex items-center justify-between pb-3">
      <p className="text-sm font-medium">{t.cart.total}</p>
      <p className="text-lg font-bold text-green-600">{formatUsd(totalCents)}</p>
    </div>

    {/* Divider */}
    <div className="border-t border-line" />

    {/* Row 2: button */}
    <div className="pt-3">
      <ButtonLink href="/checkout/review" fullWidth>
        {t.checkout.next}
        <ArrowRightIcon className="size-4" strokeWidth={2.2} />
      </ButtonLink>
    </div>
  </div>
</div>
    </div>
  );
}

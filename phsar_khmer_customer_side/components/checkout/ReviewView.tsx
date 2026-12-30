"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MapPinIcon,
} from "@/components/ui/icons";
import { useCart } from "@/lib/cart-context";
import { useLocale } from "@/lib/locale-context";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { paymentMethods, makeOrderNumber, type PaymentMethodId } from "@/lib/checkout";
import { mockUser } from "@/lib/mock-user";
import { Stepper } from "./Stepper";
import { AddressMapModal } from "./AddressMapModal";
import dynamic from "next/dynamic";
import { type OrderSnapshot } from "./OrderTracking";

const OrderTracking = dynamic(
  () => import("./OrderTracking").then((m) => m.OrderTracking),
  { ssr: false },
);

/** Checkout step 3: review address + payment, place order. */
export function ReviewView() {
  const { t, locale } = useLocale();
  const { lines, itemCount, totals, clear } = useCart();

  const [payment, setPayment] = useState<PaymentMethodId>("aba");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [orderSnapshot, setOrderSnapshot] = useState<OrderSnapshot | null>(null);
  const [address, setAddress] = useState("ផ្លូវ ៥១, សង្កាត់បឹងកេងកង ១, ខណ្ឌបឹងកេងកង, ភ្នំពេញ");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  const methods = paymentMethods(locale);

  if (orderNumber && orderSnapshot) {
    return <OrderTracking orderNumber={orderNumber} order={orderSnapshot} />;
  }

  const totalCents = totals.totalCents;

  function placeOrder() {
    setOrderSnapshot({
      items: lines.map((line) => ({
        id: line.productId,
        name: `${line.product.name[locale]} (${line.variant.label[locale]})`,
        qty: line.quantity,
        priceCents: line.variant.priceCents,
      })),
      subtotalCents: totals.subtotalCents,
      deliveryFeeCents: totals.deliveryCents,
      totalCents: totals.totalCents,
      address,
      note: deliveryNote,
    });
    setOrderNumber(makeOrderNumber());
    clear();
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 pt-4 md:px-6 lg:px-8">
        <Link
          href="/checkout"
          aria-label={t.nav.back}
          title={t.nav.back}
          className="-ml-1.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-muted"
        >
          <ChevronLeftIcon className="size-5" strokeWidth={2.2} />
        </Link>
        <div>
          <h1 className="text-lg font-bold md:text-xl">{t.checkout.title}</h1>
        </div>
      </div>

      {/* Stepper */}
      <div className="px-4 pt-4 md:px-6 lg:px-8">
        <Stepper current={2} labels={[t.nav.cart, t.checkout.title, t.checkout.success.title]} />
      </div>

      {/* Content */}
      <div className="mt-4 px-4 pb-4 md:px-6 lg:px-8">
        <div className="space-y-4">
          {/* Delivery address card */}
          <section className="rounded-card border border-line bg-surface p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">{t.checkout.reviewAddress}</h2>
              <button
                type="button"
                onClick={() => setIsMapModalOpen(true)}
                className="text-xs font-semibold text-brand-dark hover:underline"
              >
                {t.checkout.change}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setIsMapModalOpen(true)}
              className="mt-3 flex w-full gap-3 text-left p-1 -m-1 rounded-lg hover:bg-surface-muted transition-colors"
            >
              <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-mint text-brand-dark">
                <MapPinIcon className="size-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{t.checkout.home}</p>
                <p className="text-sm font-medium">{mockUser.name[locale]}</p>
                <p className="text-xs text-ink-soft">{mockUser.phone}</p>
                <p className="mt-1 text-xs text-ink-soft leading-relaxed">
                  {address}
                </p>
              </div>
              <ChevronRightIcon className="size-5 shrink-0 self-center text-ink-faint" />
            </button>

            {deliveryNote ? (
              <button
                type="button"
                onClick={() => setIsMapModalOpen(true)}
                className="mt-3 flex w-full items-start gap-2 rounded-lg border border-mint-deep bg-mint/30 p-2.5 text-left text-xs text-brand-deep transition-colors hover:border-brand-dark"
              >
                <MapPinIcon className="size-4 shrink-0 text-brand-dark mt-0.5" strokeWidth={2} />
                <div className="flex-1 min-w-0">
                  <span className="font-semibold block text-brand-dark">{t.checkout.deliveryInstructions}</span>
                  <span className="text-ink mt-0.5 block">{deliveryNote}</span>
                </div>
                <span className="text-xs font-semibold text-brand-dark underline shrink-0">{t.checkout.change}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsMapModalOpen(true)}
                className="mt-3 flex w-full items-center gap-2 rounded-lg border border-dashed border-line px-3 py-2.5 text-sm text-ink-soft transition-colors hover:border-brand-dark hover:text-brand-dark"
              >
                <MapPinIcon className="size-4 shrink-0" strokeWidth={2} />
                {t.checkout.deliveryInstructions}
              </button>
            )}
          </section>

          {/* Payment method card */}
          <section className="rounded-card border border-line bg-surface p-4">
            <h2 className="text-sm font-semibold">{t.checkout.selectPayment}</h2>
            <div className="mt-3 space-y-2">
              {methods.map((method) => {
                const selected = method.id === payment;
                return (
                  <label
                    key={method.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-card border p-3 transition-colors",
                      selected
                        ? "border-brand-dark bg-mint/50"
                        : "border-line bg-surface",
                    )}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      value={method.id}
                      checked={selected}
                      onChange={() => setPayment(method.id)}
                      className="size-4 shrink-0 accent-brand-dark"
                    />
                    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-white p-1">
                      <Image
                        src={method.icon}
                        alt={method.label}
                        width={40}
                        height={40}
                        className="size-full object-contain"
                      />
                    </div>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{method.label}</span>
                      <span className="block text-xs text-ink-soft">{method.note}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      <div className="h-32" />

      {/* Fixed bottom bar — total + Place order */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center border-t border-line bg-surface/95 shadow-[0_-4px_16px_rgba(37,61,78,0.08)] backdrop-blur-md">
        <div className="w-full max-w-[979px] px-4 pt-3 pb-5 md:px-6 lg:px-8">
          {/* Row 1: total */}
          <div className="flex items-center justify-between pb-3">
            <div>
              <p className="text-sm font-medium">{t.checkout.totalInclTax}</p>
              <button type="button" className="text-xs font-medium text-brand-dark">
                {t.checkout.seeSummary}
              </button>
            </div>
            <p className="text-lg font-bold text-green-600">{formatUsd(totalCents)}</p>
          </div>

          {/* Divider */}
          <div className="border-t border-line" />

          {/* Row 2: button */}
          <div className="pt-3">
            <Button fullWidth onClick={placeOrder}>
              {t.checkout.placeOrder}
            </Button>
          </div>
        </div>
      </div>

      {/* Interactive Map Picker Modal */}
      <AddressMapModal
        open={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
        currentAddress={address}
        currentNote={deliveryNote}
        onConfirm={({ address: newAddr, note: newNote }) => {
          setAddress(newAddr);
          setDeliveryNote(newNote);
        }}
      />
    </div>
  );
}

"use client";

import Image from "next/image";
import { useState } from "react";
import { OrderSummary } from "@/components/cart/OrderSummary";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon, MapPinIcon } from "@/components/ui/icons";
import { useCart } from "@/lib/cart-context";
import {
  emptyDelivery,
  makeOrderNumber,
  paymentMethods,
  validateDelivery,
  type DeliveryDetails,
  type DeliveryErrors,
  type PaymentMethodId,
} from "@/lib/checkout";
import { formatUsd } from "@/lib/format";
import { km } from "@/lib/i18n/km";
import { DeliveryForm } from "./DeliveryForm";
import { OrderSuccess } from "./OrderSuccess";
import { PaymentMethodList } from "./PaymentMethodList";
import { Stepper } from "./Stepper";

const stepLabels = [
  km.checkout.steps.delivery,
  km.checkout.steps.payment,
  km.checkout.steps.review,
];

/**
 * Three-step checkout. Entirely local: no network call is made and no order is
 * created — the final step just shows a mock reference number.
 */
export function CheckoutFlow() {
  const { lines, itemCount, totals, clear } = useCart();

  const [step, setStep] = useState(0);
  const [delivery, setDelivery] = useState<DeliveryDetails>(emptyDelivery);
  const [errors, setErrors] = useState<DeliveryErrors>({});
  const [payment, setPayment] = useState<PaymentMethodId>("aba");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  if (orderNumber) {
    return <OrderSuccess orderNumber={orderNumber} />;
  }

  // Guard: reaching checkout with nothing in the cart.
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

  function goNext() {
    if (step === 0) {
      const found = validateDelivery(delivery);
      setErrors(found);
      if (Object.keys(found).length > 0) return;
    }
    setStep((current) => Math.min(stepLabels.length - 1, current + 1));
  }

  function placeOrder() {
    setOrderNumber(makeOrderNumber());
    clear();
  }

  const chosenPayment = paymentMethods.find((method) => method.id === payment)!;

  return (
    <div className="pb-40">
      <div className="px-4 pt-4">
        <h1 className="text-lg font-bold">{km.checkout.title}</h1>
      </div>

      <div className="px-4 pt-4">
        <Stepper current={step} labels={stepLabels} />
      </div>

      <div className="mt-6 px-4">
        {step === 0 && (
          <DeliveryForm
            values={delivery}
            errors={errors}
            onChange={(next) => {
              setDelivery(next);
              // Clear errors as the user corrects them.
              if (Object.keys(errors).length > 0) setErrors(validateDelivery(next));
            }}
          />
        )}

        {step === 1 && (
          <PaymentMethodList value={payment} onChange={setPayment} />
        )}

        {step === 2 && (
          <div className="space-y-5">
            <section>
              <h2 className="text-sm font-semibold">
                {km.checkout.review.deliverTo}
              </h2>
              <div className="mt-2 flex gap-2 rounded-card border border-line bg-surface p-3.5 text-sm">
                <MapPinIcon className="size-5 shrink-0 text-brand-dark" />
                <div>
                  <p className="font-medium">{delivery.name}</p>
                  <p className="text-ink-soft">{delivery.phone}</p>
                  <p className="text-ink-soft">
                    {delivery.address}, {delivery.province}
                  </p>
                  {delivery.note && (
                    <p className="mt-1 text-xs text-ink-faint">{delivery.note}</p>
                  )}
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-sm font-semibold">{km.checkout.review.payWith}</h2>
              <div className="mt-2 flex items-center gap-3 rounded-card border border-line bg-surface p-3.5">
                <Image
                  src={chosenPayment.icon}
                  alt=""
                  width={44}
                  height={28}
                  className="h-7 w-11 rounded border border-line"
                />
                <span className="text-sm font-medium">{chosenPayment.label}</span>
              </div>
            </section>

            <section>
              <h2 className="text-sm font-semibold">
                {km.checkout.review.items} · {km.cart.itemCount(itemCount)}
              </h2>
              <ul className="mt-2 divide-y divide-line rounded-card border border-line bg-surface px-3.5">
                {lines.map((line) => (
                  <li
                    key={`${line.productId}-${line.variantId}`}
                    className="flex items-center gap-3 py-2.5"
                  >
                    <Image
                      src={line.product.images[0]}
                      alt=""
                      width={40}
                      height={40}
                      className="size-10 shrink-0 rounded bg-surface-muted object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-xs font-medium">
                        {line.product.name}
                      </p>
                      <p className="text-[0.7rem] text-ink-soft">
                        {line.variant.label} × {line.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold">
                      {formatUsd(line.totalCents)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-card border border-line bg-surface p-4">
              <OrderSummary totals={totals} />
            </section>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-[520px] -translate-x-1/2 border-t border-line bg-surface/95 px-4 pt-3 shadow-bar backdrop-blur-sm pb-tabbar">
        <div className="flex items-center gap-2">
          {step > 0 && (
            <Button variant="outline" onClick={() => setStep(step - 1)}>
              {km.checkout.back}
            </Button>
          )}
          {step < stepLabels.length - 1 ? (
            <Button fullWidth onClick={goNext}>
              {km.checkout.next}
              <ArrowRightIcon className="size-4" strokeWidth={2.2} />
            </Button>
          ) : (
            <Button fullWidth onClick={placeOrder}>
              {km.checkout.placeOrder} · {formatUsd(totals.totalCents)}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

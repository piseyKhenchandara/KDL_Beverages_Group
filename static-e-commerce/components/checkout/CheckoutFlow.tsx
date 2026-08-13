"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { OrderSummary } from "@/components/cart/OrderSummary";
import { Button, ButtonLink } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  CloseIcon,
  MapPinIcon,
} from "@/components/ui/icons";
import { useCart } from "@/lib/cart-context";
import {
  makeOrderNumber,
  paymentMethods,
  validateDelivery,
  type DeliveryDetails,
  type DeliveryErrors,
  type PaymentMethodId,
} from "@/lib/checkout";
import { formatUsd } from "@/lib/format";
import { useLocale } from "@/lib/locale-context";
import { mockUser } from "@/lib/mock-user";
import { DeliveryForm } from "./DeliveryForm";
import { OrderSuccess } from "./OrderSuccess";
import { PaymentMethodList } from "./PaymentMethodList";
import { Stepper } from "./Stepper";

/**
 * Three-step checkout. Entirely local: no network call is made and no order is
 * created — the final step just shows a mock reference number.
 *
 * Renders as a full-viewport column (header removed by the shell on /checkout):
 * title + stepper on top, the step content scrolls in the middle, and the
 * action bar is pinned to the bottom.
 */
export function CheckoutFlow() {
  const { t, locale } = useLocale();
  const { lines, itemCount, totals, clear } = useCart();

  const stepLabels = [
    t.checkout.steps.delivery,
    t.checkout.steps.payment,
    t.checkout.steps.review,
  ];

  const [step, setStep] = useState(0);
  const [delivery, setDelivery] = useState<DeliveryDetails>({
    name: mockUser.name[locale],
    phone: mockUser.phone,
    province: "រាជធានីភ្នំពេញ",
    address: "ផ្លូវ ៥១, សង្កាត់បឹងកេងកង ១, ខណ្ឌបឹងកេងកង, ភ្នំពេញ",
    note: "",
  });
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

  const chosenPayment = paymentMethods(locale).find((method) => method.id === payment)!;

  const actions = (
    <div className="flex items-center gap-2">
      {step > 0 && (
        <Button
          variant="outline"
          onClick={() => setStep(step - 1)}
          aria-label={t.checkout.back}
          className="px-3.5"
        >
          <ChevronLeftIcon className="size-5" strokeWidth={2.2} />
        </Button>
      )}
      {step < stepLabels.length - 1 ? (
        <Button fullWidth onClick={goNext}>
          {t.checkout.next}
          <ArrowRightIcon className="size-4" strokeWidth={2.2} />
        </Button>
      ) : (
        <Button fullWidth onClick={placeOrder}>
          {t.checkout.placeOrder} · {formatUsd(totals.totalCents)}
        </Button>
      )}
    </div>
  );

  return (
    <div className="flex h-dvh flex-col">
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

      <div className="px-4 pt-4 md:mx-auto md:max-w-2xl md:px-6 lg:px-8">
        <Stepper current={step} labels={stepLabels} />
      </div>

      <div className="mt-4 min-h-0 flex-1 overflow-y-auto px-4 pb-4 md:mx-auto md:w-full md:max-w-2xl md:px-6 lg:px-8">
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
                {t.checkout.review.deliverTo}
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
              <h2 className="text-sm font-semibold">{t.checkout.review.payWith}</h2>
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
                {t.checkout.review.items} · {t.cart.itemCount(itemCount)}
              </h2>
              <div className="mt-2 rounded-card border border-line bg-surface">
                <ul className="max-h-52 overflow-y-auto divide-y divide-line px-3.5 md:max-h-64">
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
                          {line.product.name[locale]}
                        </p>
                        <p className="text-[0.7rem] text-ink-soft">
                          {line.variant.label[locale]} × {line.quantity}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold">
                        {formatUsd(line.totalCents)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="rounded-card border border-line bg-surface p-4">
              <OrderSummary totals={totals} />
            </section>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 z-30 shrink-0 border-t border-line bg-surface/95 px-4 py-3 shadow-[0_-4px_16px_rgba(37,61,78,0.08)] backdrop-blur-md md:px-6 lg:px-8">
        <div className="md:mx-auto md:max-w-2xl">{actions}</div>
      </div>
    </div>
  );
}

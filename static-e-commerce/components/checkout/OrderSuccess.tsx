"use client";

import { ButtonLink } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/icons";
import { useLocale } from "@/lib/locale-context";
import { Stepper } from "./Stepper";

export interface OrderSuccessProps {
  orderNumber: string;
}

export function OrderSuccess({ orderNumber }: OrderSuccessProps) {
  const { t } = useLocale();
  return (
    <div className="flex flex-col h-dvh">
      {/* Step indicator */}
      <div className="px-4 pt-4 md:px-6 lg:px-8 md:mx-auto md:w-full md:max-w-2xl">
        <Stepper current={2} labels={[t.nav.cart, t.checkout.title, t.checkout.success.title]} />
      </div>

      <div className="flex flex-col items-center justify-center flex-1 px-6 py-8 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-mint text-brand-dark">
          <CheckIcon className="size-10" strokeWidth={2.6} />
        </span>

        <h1 className="mt-5 text-xl font-bold">{t.checkout.success.title}</h1>
        <p className="mt-2 max-w-[17rem] text-sm text-ink-soft">
          {t.checkout.success.body}
        </p>

        <p className="mt-5 rounded-card border border-line bg-surface-muted px-5 py-3 text-sm">
          <span className="text-ink-soft">{t.checkout.success.orderNumber}: </span>
          <span className="font-bold tabular-nums">{orderNumber}</span>
        </p>

        <p className="mt-3 text-[0.7rem] text-ink-faint">
          {t.checkout.success.mockNotice}
        </p>

        <ButtonLink href="/delivery-progress" className="mt-6">
          {t.checkout.success.backHome}
        </ButtonLink>
      </div>
    </div>
  );
}

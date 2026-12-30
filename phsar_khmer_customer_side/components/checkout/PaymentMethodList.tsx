"use client";

import Image from "next/image";
import { cn } from "@/lib/cn";
import { paymentMethods } from "@/lib/checkout";
import { useLocale } from "@/lib/locale-context";
import type { PaymentMethodId } from "@/lib/checkout";

export interface PaymentMethodListProps {
  value: PaymentMethodId;
  onChange: (next: PaymentMethodId) => void;
  compact?: boolean;
}

export function PaymentMethodList({ value, onChange, compact = false }: PaymentMethodListProps) {
  const { t, locale } = useLocale();
  const methods = paymentMethods(locale);

  return (
    <div>
      <div className={cn("grid grid-cols-2 gap-3", compact ? "mt-0" : "mt-3")}>
        {methods.map((method) => {
          const selected = method.id === value;
          return (
            <label
              key={method.id}
              className={cn(
                "relative flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 p-4 transition-all duration-200 min-h-[140px] justify-center",
                selected
                  ? "border-brand-dark bg-mint/40 shadow-md"
                  : "border-line bg-surface hover:border-brand/40 hover:bg-surface-muted",
              )}
            >
              <input
                type="radio"
                name="payment-method"
                value={method.id}
                checked={selected}
                onChange={() => onChange(method.id)}
                className="sr-only"
              />

              {selected && (
                <span className="absolute right-2.5 top-2.5 flex size-5 items-center justify-center rounded-full bg-brand-dark text-white text-[0.65rem] font-bold">
                  ✓
                </span>
              )}

              <div className="flex h-16 w-full items-center justify-center rounded-xl bg-white shadow-sm border border-line px-2">
                <Image
                  src={method.icon}
                  alt={method.label}
                  width={120}
                  height={60}
                  className="max-h-12 w-full object-contain"
                />
              </div>

              <span className="text-center w-full">
                <span className={cn("block text-sm font-bold", selected ? "text-brand-dark" : "text-ink")}>
                  {method.label}
                </span>
                <span className="block text-[0.65rem] text-ink-soft leading-tight mt-0.5">
                  {method.note}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {!compact && (
        <div className="mt-5 rounded-2xl bg-surface-muted p-4 text-center">
          <p className="text-xs font-semibold text-ink-soft">
            {t.checkout.payment.scanHint}
          </p>
          <Image
            src="/mock_qrcode.jpg"
            alt={t.checkout.payment.scanHint}
            width={907}
            height={1280}
            className="mx-auto mt-3 h-auto max-h-64 w-full max-w-[200px]"
            priority
          />
        </div>
      )}

      {!compact && (
        <p className="mt-3 text-[0.7rem] text-ink-faint">
          {t.checkout.payment.mockNotice}
        </p>
      )}
    </div>
  );
}

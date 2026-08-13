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

/** Radio cards for the payment step. Nothing is processed. */
export function PaymentMethodList({ value, onChange, compact = false }: PaymentMethodListProps) {
  const { t, locale } = useLocale();
  const methods = paymentMethods(locale);
  return (
    <div>
      <div className={compact ? "space-y-2" : "mt-3 space-y-2"}>
        {methods.map((method) => {
          const selected = method.id === value;
          return (
            <label
              key={method.id}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-card border transition-colors",
                compact ? "p-2.5" : "p-3",
                selected ? "border-brand-dark bg-mint/50" : "border-line-strong bg-surface",
              )}
            >
              <input
                type="radio"
                name="payment-method"
                value={method.id}
                checked={selected}
                onChange={() => onChange(method.id)}
                className="size-4 shrink-0 accent-brand-dark"
              />
              <Image
                src={method.icon}
                alt=""
                width={44}
                height={28}
                className="h-6 w-10 shrink-0 rounded border border-line bg-surface"
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{method.label}</span>
                <span className="block text-xs text-ink-soft">{method.note}</span>
              </span>
            </label>
          );
        })}
      </div>

      {!compact && value !== "cod" && (
        <div className="mt-4 text-center">
          <p className="text-xs font-semibold text-ink-soft">
            {t.checkout.payment.scanHint}
          </p>
          <Image
            src="/mock_qrcode.jpg"
            alt={t.checkout.payment.scanHint}
            width={907}
            height={1280}
            className="mx-auto mt-2 h-auto max-h-72 w-full max-w-[240px]"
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

import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { km } from "@/lib/i18n/km";
import type { OrderTotals } from "@/lib/promo-codes";

export interface OrderSummaryProps {
  totals: OrderTotals;
  className?: string;
}

/** Subtotal, discount, delivery and total. */
export function OrderSummary({ totals, className }: OrderSummaryProps) {
  return (
    <dl className={cn("space-y-2 text-sm", className)}>
      <div className="flex justify-between">
        <dt className="text-ink-soft">{km.cart.subtotal}</dt>
        <dd className="font-medium">{formatUsd(totals.subtotalCents)}</dd>
      </div>

      {totals.discountCents > 0 && (
        <div className="flex justify-between">
          <dt className="text-ink-soft">{km.cart.discount}</dt>
          <dd className="font-medium text-brand-dark">
            -{formatUsd(totals.discountCents)}
          </dd>
        </div>
      )}

      <div className="flex justify-between">
        <dt className="text-ink-soft">{km.cart.delivery}</dt>
        <dd className="font-medium">
          {totals.deliveryCents === 0 ? (
            <span className="text-brand-dark">{km.cart.free}</span>
          ) : (
            formatUsd(totals.deliveryCents)
          )}
        </dd>
      </div>

      <div className="flex justify-between border-t border-line pt-2 text-base">
        <dt className="font-semibold">{km.cart.total}</dt>
        <dd className="font-bold text-price">{formatUsd(totals.totalCents)}</dd>
      </div>
    </dl>
  );
}

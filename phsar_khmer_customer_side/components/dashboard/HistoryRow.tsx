"use client";

import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import type { Delivery, DeliveryStatus } from "@/lib/data/deliveries";

/** Compact history row — foodpanda style: more padding, cleaner. */
export function HistoryRow({
  delivery,
  locale,
  statusLabel,
}: {
  delivery: Delivery;
  locale: "km" | "en";
  statusLabel: string;
}) {
  const statusStyles: Record<DeliveryStatus, string> = {
    delivered: "bg-mint text-brand-deep",
    cancelled: "bg-price/10 text-price",
    pending: "bg-surface-muted text-ink-soft",
    picked_up: "bg-star/25 text-ink",
    in_transit: "bg-promo-blue/15 text-promo-blue",
    arrived: "bg-brand/15 text-brand-dark",
  };

  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold">{delivery.id}</p>
        <p className="text-xs text-ink-faint">
          {delivery.customer[locale]} · {delivery.items} {locale === "km" ? "មុខ" : delivery.items === 1 ? "item" : "items"}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-sm font-bold">{formatUsd(delivery.totalCents)}</p>
        <span
          className={cn(
            "mt-0.5 inline-flex rounded-pill px-2.5 py-0.5 text-[0.7rem] font-semibold",
            statusStyles[delivery.status],
          )}
        >
          {statusLabel}
        </span>
      </div>
    </div>
  );
}

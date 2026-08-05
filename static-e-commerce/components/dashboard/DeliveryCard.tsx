"use client";

import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import type { Delivery, DeliveryStatus } from "@/lib/data/deliveries";

const statusStyles: Record<DeliveryStatus, string> = {
  pending: "bg-surface-muted text-ink-soft",
  picked_up: "bg-star/25 text-ink",
  in_transit: "bg-promo-blue/15 text-promo-blue",
  arrived: "bg-brand/15 text-brand-dark",
  delivered: "bg-mint text-brand-deep",
  cancelled: "bg-price/10 text-price",
};

export function StatusBadge({ status, label }: { status: DeliveryStatus; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-pill px-2.5 py-0.5 text-[0.7rem] font-semibold",
        statusStyles[status],
      )}
    >
      {label}
    </span>
  );
}

/** Active delivery card — used in both customer and driver views. */
export function DeliveryCard({
  delivery,
  locale,
  statusLabel,
  showDriver = false,
}: {
  delivery: Delivery;
  locale: "km" | "en";
  statusLabel: string;
  showDriver?: boolean;
}) {
  return (
    <article className="rounded-card border border-line bg-surface p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold">{delivery.id}</p>
          <p className="text-xs text-ink-faint">
            {delivery.customer[locale]} · {delivery.items} {locale === "km" ? "មុខ" : delivery.items === 1 ? "item" : "items"}
          </p>
          <p className="mt-1 truncate text-xs text-ink-soft">{delivery.address[locale]}</p>
        </div>
        <div className="shrink-0 text-right">
          <StatusBadge status={delivery.status} label={statusLabel} />
          {delivery.eta && delivery.eta !== "—" && (
            <p className="mt-1 text-xs text-ink-faint">ETA {delivery.eta}</p>
          )}
          <p className="mt-0.5 text-sm font-semibold">{formatUsd(delivery.totalCents)}</p>
        </div>
      </div>

      {showDriver && delivery.driver && (
        <div className="mt-2.5 flex items-center gap-2 border-t border-line pt-2.5 text-xs text-ink-soft">
          <span className="font-medium text-ink">{delivery.driver.name}</span>
          <span aria-hidden="true">·</span>
          <span>{delivery.driver.phone}</span>
          <span aria-hidden="true">·</span>
          <span>{delivery.driver.vehicle}</span>
        </div>
      )}
    </article>
  );
}

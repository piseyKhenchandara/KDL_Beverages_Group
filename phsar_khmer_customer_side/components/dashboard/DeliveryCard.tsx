"use client";

import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { MapPinIcon } from "@/components/ui/icons";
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
        "inline-flex rounded-pill px-3 py-1 text-xs font-semibold",
        statusStyles[status],
      )}
    >
      {label}
    </span>
  );
}

/** Active delivery card — foodpanda style: shadow, bold status, address with icon. */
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
    <article className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold">{delivery.id}</p>
          <p className="text-xs text-ink-faint">
            {delivery.customer[locale]} · {delivery.items} {locale === "km" ? "មុខ" : delivery.items === 1 ? "item" : "items"}
          </p>
        </div>
        <StatusBadge status={delivery.status} label={statusLabel} />
      </div>

      <div className="mt-2.5 flex items-start gap-1.5">
        <MapPinIcon className="mt-0.5 size-3.5 shrink-0 text-ink-faint" />
        <p className="text-xs text-ink-soft">{delivery.address[locale]}</p>
      </div>

      <div className="mt-3 flex items-center justify-between">
        {delivery.eta && delivery.eta !== "—" ? (
          <span className="inline-flex items-center gap-1 rounded-pill bg-brand/10 px-2.5 py-1 text-xs font-semibold text-brand-dark">
            ETA {delivery.eta}
          </span>
        ) : (
          <span />
        )}
        <p className="text-base font-bold text-ink">{formatUsd(delivery.totalCents)}</p>
      </div>

      {showDriver && delivery.driver && (
        <div className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-xs text-ink-soft">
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

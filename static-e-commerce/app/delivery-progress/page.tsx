"use client";

import { useLocale } from "@/lib/locale-context";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { PhoneIcon, MapPinIcon, TruckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { deliveries } from "@/lib/data/deliveries";
import { ProgressStepper } from "@/components/dashboard/ProgressStepper";
import { DeliveryMap } from "@/components/dashboard/DeliveryMap";

/** Client tracking view — shows a single delivery's progress.
 *  In a real app the delivery ID would come from the URL. Here we use the
 *  first active delivery as the demo. */
export default function DeliveryProgressPage() {
  const { t, locale } = useLocale();
  const delivery = deliveries.find((d) => !["delivered", "cancelled"].includes(d.status)) ?? deliveries[0];

  const statusLabel = (status: string) =>
    t.tracking.statusLabels[status as keyof typeof t.tracking.statusLabels];

  return (
    <div className="pb-8">
      {/* Header */}
      <section className="bg-gradient-to-b from-brand-dark to-brand-deep px-4 pb-5 pt-5 text-white md:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <p className="text-xs text-white/60">{t.tracking.orderNumber}</p>
          <LanguageSwitcher />
        </div>
        <h1 className="mt-1 text-xl font-bold">{delivery.id}</h1>
        <div className="mt-3 flex items-center gap-3">
          <span className={cn("inline-flex rounded-pill bg-white/20 px-3 py-1 text-xs font-semibold text-white")}>
            {statusLabel(delivery.status)}
          </span>
          {delivery.eta && delivery.eta !== "—" && (
            <span className="inline-flex items-center gap-1 rounded-pill bg-white px-3 py-1 text-xs font-semibold text-brand-dark">
              <TruckIcon className="size-3.5" />
              {t.tracking.estimatedArrival}: {delivery.eta}
            </span>
          )}
        </div>
      </section>

      {/* Progress stepper */}
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <div className="rounded-card border border-line bg-surface p-4 shadow-card">
          <ProgressStepper
            events={delivery.timeline.map((e) => ({
              ...e,
              title: e.title[locale],
              description: e.description[locale],
            }))}
            currentStatus={delivery.status}
          />
        </div>
      </section>

      {/* Live tracking map */}
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <DeliveryMap status={delivery.status} />
      </section>

      {/* Driver info */}
      {delivery.driver && (
        <section className="px-4 pt-5 md:px-6 lg:px-8">
          <h2 className="text-base font-bold">{t.tracking.driverInfo}</h2>
          <div className="mt-3 flex items-center gap-3 rounded-card border border-line bg-surface p-4 shadow-card">
            <div className="grid size-12 shrink-0 place-items-center rounded-full bg-mint text-brand-dark">
              <TruckIcon className="size-5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{delivery.driver.name}</p>
              <p className="text-xs text-ink-faint">{delivery.driver.vehicle}</p>
            </div>
            <a
              href={`tel:${delivery.driver.phone.replace(/\s/g, "")}`}
              aria-label={t.tracking.callDriver}
              className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-dark text-white"
            >
              <PhoneIcon className="size-4" strokeWidth={2} />
            </a>
          </div>
        </section>
      )}

      {/* Delivery address */}
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <h2 className="text-base font-bold">{t.tracking.deliveryAddress}</h2>
        <div className="mt-3 flex items-start gap-3 rounded-card border border-line bg-surface p-4 shadow-card">
          <MapPinIcon className="mt-0.5 size-5 shrink-0 text-brand-dark" />
          <div className="min-w-0">
            <p className="text-sm font-medium">{delivery.address[locale]}</p>
            {delivery.instructions && (
              <p className="mt-1 text-xs text-ink-faint">
                {t.tracking.instructions}: {delivery.instructions[locale]}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Order items */}
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <h2 className="text-base font-bold">{t.tracking.orderItems}</h2>
        <div className="mt-3 rounded-card border border-line bg-surface shadow-card">
          <ul className="divide-y divide-line">
            {delivery.itemDetails.map((item, i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-semibold text-ink-faint">
                    {item.quantity}×
                  </span>
                  <span className="text-sm">{item.name[locale]}</span>
                </div>
                <span className="shrink-0 text-sm font-medium">{formatUsd(item.priceCents * item.quantity)}</span>
              </li>
            ))}
          </ul>

          {/* Totals */}
          <div className="space-y-1.5 border-t border-line px-4 py-3">
            <div className="flex justify-between text-xs text-ink-soft">
              <span>{t.tracking.subtotal}</span>
              <span>{formatUsd(delivery.totalCents - delivery.deliveryFeeCents)}</span>
            </div>
            <div className="flex justify-between text-xs text-ink-soft">
              <span>{t.tracking.deliveryFee}</span>
              <span>{delivery.deliveryFeeCents === 0 ? t.cart.free : formatUsd(delivery.deliveryFeeCents)}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-sm font-bold">
              <span>{t.tracking.total}</span>
              <span>{formatUsd(delivery.totalCents)}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useLocale } from "@/lib/locale-context";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { PackageIcon, CheckIcon, StarIcon, PhoneIcon, TruckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import {
  deliveries,
  getActiveDeliveries,
  type DeliveryStatus,
} from "@/lib/data/deliveries";
import { StatCard } from "@/components/dashboard/StatCard";
import { HistoryRow } from "@/components/dashboard/HistoryRow";
import type { Dictionary } from "@/lib/i18n";

const statusStyles: Record<DeliveryStatus, string> = {
  pending: "bg-surface-muted text-ink-soft",
  picked_up: "bg-star/25 text-ink",
  in_transit: "bg-promo-blue/15 text-promo-blue",
  arrived: "bg-brand/15 text-brand-dark",
  delivered: "bg-mint text-brand-deep",
  cancelled: "bg-price/10 text-price",
};

const nextStatus: Partial<Record<DeliveryStatus, DeliveryStatus>> = {
  pending: "picked_up",
  picked_up: "in_transit",
  in_transit: "arrived",
  arrived: "delivered",
};

const nextActionKey: Partial<Record<DeliveryStatus, keyof Dictionary["delivery"]["statusActions"]>> = {
  pending: "pickUp",
  picked_up: "startDelivery",
  in_transit: "markArrived",
  arrived: "complete",
};

export default function DeliveryPage() {
  const { t, locale } = useLocale();
  const [deliveryList, setDeliveryList] = useState(deliveries);
  const [isOnline, setIsOnline] = useState(true);

  const active = getActiveDeliveries();
  const completed = deliveryList.filter((d) => ["delivered", "cancelled"].includes(d.status));
  const completedCount = completed.filter((d) => d.status === "delivered").length;
  const earnings = deliveryList
    .filter((d) => d.status === "delivered")
    .reduce((sum, d) => sum + d.totalCents, 0);

  const statusLabel = (status: string) =>
    t.delivery.statusLabels[status as keyof typeof t.delivery.statusLabels];

  function updateStatus(id: string, newStatus: DeliveryStatus) {
    setDeliveryList((list) =>
      list.map((d) => (d.id === id ? { ...d, status: newStatus } : d)),
    );
  }

  return (
    <div className="pb-8">
      {/* Driver header */}
      <section className="bg-gradient-to-b from-brand-dark to-brand-deep px-4 pb-5 pt-5 text-white md:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <p className="text-xs text-white/60">{t.delivery.title}</p>
          <LanguageSwitcher />
        </div>

        <div className="mt-3 flex items-center gap-4">
          <div className="grid size-14 shrink-0 place-items-center rounded-full bg-white/20 text-xl font-bold">
            D
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold">Dara</h1>
            <div className="flex items-center gap-2 text-xs text-white/70">
              <span className="flex items-center gap-0.5">
                <StarIcon className="size-3" />
                4.8
              </span>
              <span aria-hidden="true">·</span>
              <span>Wave</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOnline(!isOnline)}
            className={cn(
              "rounded-pill px-3 py-1 text-xs font-semibold transition-colors",
              isOnline ? "bg-white text-brand-dark" : "bg-white/20 text-white",
            )}
          >
            {isOnline ? t.delivery.online : t.delivery.offline}
          </button>
        </div>
      </section>

      {/* Stats */}
      <section className="px-4 pt-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-3 gap-2.5">
          <StatCard icon={<PackageIcon className="size-5" />} value={active.length} label={t.delivery.assigned} />
          <StatCard icon={<CheckIcon className="size-5" />} value={completedCount} label={t.delivery.completed} />
          <StatCard icon={<TruckIcon className="size-5" />} value={formatUsd(earnings)} label={`${t.delivery.earnings} ${t.delivery.today}`} />
        </div>
      </section>

      {/* Active deliveries */}
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <h2 className="text-base font-bold">{t.delivery.activeList}</h2>
        <div className="mt-3 space-y-3">
          {active.length === 0 ? (
            <p className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-faint shadow-card">
              {t.dashboard.noActive}
            </p>
          ) : (
            active.map((d) => (
              <article key={d.id} className="rounded-card border border-line bg-surface p-4 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold">{d.id}</p>
                    <p className="text-xs text-ink-faint">{d.customer[locale]}</p>
                  </div>
                  <span className={cn("inline-flex rounded-pill px-3 py-1 text-xs font-semibold", statusStyles[d.status])}>
                    {statusLabel(d.status)}
                  </span>
                </div>

                <p className="mt-2 truncate text-xs text-ink-soft">{d.address[locale]}</p>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-bold">{formatUsd(d.totalCents)}</span>
                  <span className="text-xs text-ink-faint">{d.items} {t.dashboard.items}</span>
                </div>

                {/* Actions */}
                <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                  <a
                    href={`tel:${d.phone.replace(/\s/g, "")}`}
                    className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink"
                  >
                    <PhoneIcon className="size-3.5" />
                    {t.delivery.call}
                  </a>
                  {nextStatus[d.status] && nextActionKey[d.status] && (
                    <button
                      type="button"
                      onClick={() => updateStatus(d.id, nextStatus[d.status]!)}
                      className="ml-auto inline-flex rounded-pill bg-brand-dark px-4 py-1.5 text-xs font-semibold text-white"
                    >
                      {t.delivery.statusActions[nextActionKey[d.status]!]}
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      {/* History */}
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <h2 className="text-base font-bold">{t.delivery.history}</h2>
        <div className="mt-2 rounded-card border border-line bg-surface px-4 shadow-card divide-y divide-line">
          {completed.map((d) => (
            <HistoryRow key={d.id} delivery={d} locale={locale} statusLabel={statusLabel(d.status)} />
          ))}
        </div>
      </section>
    </div>
  );
}

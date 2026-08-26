"use client";

import { useMemo, useState } from "react";
import {
  BanknoteIcon,
  CreditCardIcon,
  PhoneIcon,
  StarIcon,
  TruckIcon,
  UserIcon,
} from "@/components/ui/icons";
import {
  getCompletedDeliveries,
  isMarkedDelivered,
} from "@/lib/data/deliveries";
import { formatUsd } from "@/lib/format";
import { useLocale } from "@/lib/locale-context";

const DRIVER_PROFILE = {
  name: "Sok Dara",
  driverId: "KDL-DRV-1024",
  phone: "012 345 678",
  rating: 4.9,
  deliveries: 1240,
  vehicle: "Honda Wave",
  plate: "ភ្នំពេញ 1AB-1234",
};

function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function DriverAccountPage() {
  const { t } = useLocale();
  const [signedOut, setSignedOut] = useState(false);

  const todayStats = useMemo(() => {
    const todayKey = localDateKey(new Date());
    const delivered = getCompletedDeliveries().filter(
      (d) => d.status === "delivered" || isMarkedDelivered(d.id),
    );
    const today = delivered.filter((d) => d.placedAt === todayKey);
    const cash = today
      .filter((d) => d.paymentMethod === "cash")
      .reduce((sum, d) => sum + d.totalCents, 0);
    const bank = today
      .filter((d) => d.paymentMethod === "qr" || d.paymentMethod === "bank")
      .reduce((sum, d) => sum + d.totalCents, 0);
    return { count: today.length, cash, bank, total: cash + bank };
  }, []);

  return (
    <div className="space-y-4 px-4 py-4 md:px-6 lg:px-8">
      {/* Profile card */}
      <section className="rounded-card border border-line bg-surface p-4 shadow-card">
        <div className="flex items-center gap-3">
          <div className="grid size-14 shrink-0 place-items-center rounded-full bg-mint text-lg font-bold text-brand-dark">
            {DRIVER_PROFILE.name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold">{DRIVER_PROFILE.name}</p>
            <p className="text-xs text-ink-soft">
              {t.delivery.driverId}: {DRIVER_PROFILE.driverId}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-soft">
              <span className="inline-flex items-center gap-1">
                <StarIcon className="size-3.5 text-brand-dark" />
                <span className="font-semibold text-ink">
                  {DRIVER_PROFILE.rating.toFixed(1)}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {DRIVER_PROFILE.deliveries.toLocaleString()} {t.delivery.totalDeliveries}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Today's earnings — deep green anchor */}
      <section className="rounded-card bg-brand-dark p-4 text-white shadow-card">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">{t.delivery.todayEarnings}</p>
          <span className="rounded-pill bg-white/15 px-2.5 py-1 text-xs font-semibold">
            {todayStats.count} {t.delivery.completed}
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2 text-white/80">
              <BanknoteIcon className="size-4" strokeWidth={2} />
              {t.delivery.cashCollected}
            </span>
            <span className="font-semibold">{formatUsd(todayStats.cash)}</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2 text-white/80">
              <CreditCardIcon className="size-4" strokeWidth={2} />
              {t.delivery.bankCollected}
            </span>
            <span className="font-semibold">{formatUsd(todayStats.bank)}</span>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-white/20 pt-2.5">
            <span className="inline-flex items-center gap-2 font-semibold">
              <UserIcon className="size-4" strokeWidth={2} />
              {t.delivery.collectedToday}
            </span>
            <span className="text-lg font-bold">{formatUsd(todayStats.total)}</span>
          </div>
        </div>
      </section>

      {/* Vehicle info */}
      <section className="rounded-card border border-line bg-surface p-4 shadow-card">
        <h2 className="text-sm font-semibold">{t.delivery.vehicleInfo}</h2>
        <dl className="mt-3 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="inline-flex items-center gap-2 text-ink-soft">
              <TruckIcon className="size-4 text-brand-dark" strokeWidth={2} />
              {t.delivery.vehicleInfo}
            </dt>
            <dd className="font-medium">{DRIVER_PROFILE.vehicle}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="inline-flex items-center gap-2 text-ink-soft">
              <UserIcon className="size-4 text-brand-dark" strokeWidth={2} />
              {t.delivery.plate}
            </dt>
            <dd className="font-medium">{DRIVER_PROFILE.plate}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="inline-flex items-center gap-2 text-ink-soft">
              <PhoneIcon className="size-4 text-brand-dark" strokeWidth={2} />
              {t.delivery.phone}
            </dt>
            <dd className="font-medium">{DRIVER_PROFILE.phone}</dd>
          </div>
        </dl>
      </section>

      {/* Sign out */}
      <section>
        {signedOut ? (
          <p className="rounded-card border border-line bg-surface p-4 text-center text-sm text-ink-soft shadow-card">
            {t.delivery.signedOutNote}
          </p>
        ) : (
          <button
            type="button"
            onClick={() => setSignedOut(true)}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill border border-price/40 bg-surface px-5 text-[0.95rem] font-semibold text-price transition-colors select-none hover:bg-price/10"
          >
            {t.delivery.signOut}
          </button>
        )}
      </section>
    </div>
  );
}

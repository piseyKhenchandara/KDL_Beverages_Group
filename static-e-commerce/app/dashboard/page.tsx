"use client";

import { useState } from "react";
import { useLocale } from "@/lib/locale-context";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { PackageIcon, TruckIcon, CheckIcon, ClockIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import {
  getActiveDeliveries,
  getCompletedDeliveries,
  type Delivery,
} from "@/lib/data/deliveries";
import { StatCard } from "@/components/dashboard/StatCard";
import { DeliveryCard } from "@/components/dashboard/DeliveryCard";
import { ProgressStepper } from "@/components/dashboard/ProgressStepper";
import { HistoryRow } from "@/components/dashboard/HistoryRow";

type Tab = "customer" | "driver";

export default function DashboardPage() {
  const { t, locale } = useLocale();
  const [tab, setTab] = useState<Tab>("customer");

  const active = getActiveDeliveries();
  const completed = getCompletedDeliveries();
  const totalItemsToday = active.reduce((sum, d) => sum + d.items, 0);

  const statusLabel = (status: string) =>
    t.dashboard.statusLabels[status as keyof typeof t.dashboard.statusLabels];

  return (
    <div className="pb-8">
      {/* Header */}
      <section className="bg-gradient-to-b from-brand-dark to-brand-deep px-4 py-6 text-white md:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold">{t.dashboard.title}</h1>
          <LanguageSwitcher />
        </div>

        {/* Tab switcher */}
        <div className="mt-4 inline-flex overflow-hidden rounded-pill border border-white/30">
          {(["customer", "driver"] as Tab[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                "px-4 py-1.5 text-sm font-medium transition-colors",
                tab === key ? "bg-white text-brand-dark" : "text-white/80 hover:text-white",
              )}
            >
              {key === "customer" ? t.dashboard.customerTab : t.dashboard.driverTab}
            </button>
          ))}
        </div>
      </section>

      {tab === "customer" ? (
        <CustomerView
          locale={locale}
          active={active}
          completed={completed}
          totalItemsToday={totalItemsToday}
          statusLabel={statusLabel}
        />
      ) : (
        <DriverView
          locale={locale}
          active={active}
          completed={completed}
          statusLabel={statusLabel}
        />
      )}
    </div>
  );
}

function CustomerView({
  locale,
  active,
  completed,
  totalItemsToday,
  statusLabel,
}: {
  locale: "km" | "en";
  active: Delivery[];
  completed: Delivery[];
  totalItemsToday: number;
  statusLabel: (s: string) => string;
}) {
  const { t } = useLocale();

  return (
    <>
      {/* Stats */}
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <StatCard icon={<TruckIcon className="size-5" />} value={active.length} label={t.dashboard.statActive} />
          <StatCard icon={<PackageIcon className="size-5" />} value={totalItemsToday} label={t.dashboard.statItemsToday} />
          <StatCard icon={<CheckIcon className="size-5" />} value={completed.length} label={t.dashboard.statWeekly} />
        </div>
      </section>

      {/* Active deliveries */}
      <section className="px-4 pt-6 md:px-6 lg:px-8">
        <h2 className="text-base font-semibold">{t.dashboard.activeDeliveries}</h2>
        <div className="mt-3 space-y-2">
          {active.length === 0 ? (
            <p className="rounded-card border border-line bg-surface p-6 text-center text-sm text-ink-faint">
              {t.dashboard.noActive}
            </p>
          ) : (
            active.map((d) => (
              <DeliveryCard
                key={d.id}
                delivery={d}
                locale={locale}
                statusLabel={statusLabel(d.status)}
              />
            ))
          )}
        </div>
      </section>

      {/* Tracking timeline for the first active delivery */}
      {active[0] && (
        <section className="px-4 pt-6 md:px-6 lg:px-8">
          <h2 className="text-base font-semibold">{t.dashboard.tracking}</h2>
          <p className="mt-0.5 text-xs text-ink-faint">{active[0].id}</p>
          <div className="mt-3 rounded-card border border-line bg-surface p-4">
            <ProgressStepper
              events={active[0].timeline.map((e) => ({
                ...e,
                title: e.title[locale],
                description: e.description[locale],
              }))}
              currentStatus={active[0].status}
            />
          </div>
        </section>
      )}

      {/* History */}
      <section className="px-4 pt-6 md:px-6 lg:px-8">
        <h2 className="text-base font-semibold">{t.dashboard.history}</h2>
        <div className="mt-2 rounded-card border border-line bg-surface px-3.5 divide-y divide-line">
          {completed.map((d) => (
            <HistoryRow key={d.id} delivery={d} locale={locale} statusLabel={statusLabel(d.status)} />
          ))}
        </div>
      </section>
    </>
  );
}

function DriverView({
  locale,
  active,
  completed,
  statusLabel,
}: {
  locale: "km" | "en";
  active: Delivery[];
  completed: Delivery[];
  statusLabel: (s: string) => string;
}) {
  const { t } = useLocale();
  const assigned = active.length;
  const done = completed.filter((d) => d.status === "delivered").length;
  const remaining = assigned - done;

  return (
    <>
      {/* Stats */}
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <StatCard icon={<PackageIcon className="size-5" />} value={assigned} label={t.dashboard.statAssigned} />
          <StatCard icon={<CheckIcon className="size-5" />} value={done} label={t.dashboard.statCompleted} />
          <StatCard icon={<ClockIcon className="size-5" />} value={remaining} label={t.dashboard.statRemaining} />
        </div>
      </section>

      {/* Route list */}
      <section className="px-4 pt-6 md:px-6 lg:px-8">
        <h2 className="text-base font-semibold">{t.dashboard.route}</h2>
        <div className="mt-3 space-y-2">
          {active.map((d, i) => (
            <div key={d.id}>
              <div className="mb-1 flex items-center gap-2 px-1">
                <span className="grid size-5 place-items-center rounded-full bg-brand-dark text-[0.65rem] font-bold text-white">
                  {i + 1}
                </span>
                <span className="text-xs text-ink-faint">
                  {d.eta && d.eta !== "—" ? `${t.dashboard.timeWindow}: ${d.eta}` : ""}
                </span>
              </div>
              <DeliveryCard
                delivery={d}
                locale={locale}
                statusLabel={statusLabel(d.status)}
                showDriver
              />
            </div>
          ))}
        </div>
      </section>

      {/* Progress */}
      <section className="px-4 pt-6 md:px-6 lg:px-8">
        <h2 className="text-base font-semibold">{t.dashboard.progress}</h2>
        <div className="mt-3 rounded-card border border-line bg-surface p-4">
          <ProgressStepper
            events={[
              { time: "08:00", status: "pending" as const, title: "Shift started", description: "Checked in for today's route" },
              { time: "13:20", status: "picked_up" as const, title: "Pickups complete", description: "All packages collected from store" },
              { time: "14:00", status: "in_transit" as const, title: "Delivering", description: `${remaining} stops remaining` },
              { time: "17:00", status: "delivered" as const, title: "Shift ends", description: "All deliveries completed" },
            ]}
            currentStatus="in_transit"
          />
        </div>
      </section>

      {/* History */}
      <section className="px-4 pt-6 md:px-6 lg:px-8">
        <h2 className="text-base font-semibold">{t.dashboard.history}</h2>
        <div className="mt-2 rounded-card border border-line bg-surface px-3.5 divide-y divide-line">
          {completed.map((d) => (
            <HistoryRow key={d.id} delivery={d} locale={locale} statusLabel={statusLabel(d.status)} />
          ))}
        </div>
      </section>
    </>
  );
}

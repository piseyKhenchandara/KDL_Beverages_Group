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
import { DriverCard } from "@/components/dashboard/DriverCard";
import { PromoBanner } from "@/components/dashboard/PromoBanner";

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
      <section className="bg-gradient-to-b from-brand-dark to-brand-deep px-4 pb-5 pt-5 text-white md:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-white/60">{t.dashboard.title}</p>
            <h1 className="text-xl font-bold">Dashboard</h1>
          </div>
          <LanguageSwitcher />
        </div>

        {/* Tab switcher */}
        <div className="mt-4 inline-flex w-full overflow-hidden rounded-pill border border-white/20">
          {(["customer", "driver"] as Tab[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                "flex-1 px-4 py-2 text-sm font-semibold transition-colors",
                tab === key ? "bg-white text-brand-dark" : "text-white/70 hover:text-white",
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
      <section className="px-4 pt-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-3 gap-2.5">
          <StatCard icon={<TruckIcon className="size-5" />} value={active.length} label={t.dashboard.statActive} />
          <StatCard icon={<PackageIcon className="size-5" />} value={totalItemsToday} label={t.dashboard.statItemsToday} />
          <StatCard icon={<CheckIcon className="size-5" />} value={completed.length} label={t.dashboard.statWeekly} />
        </div>
      </section>

      {/* Promo */}
      <section className="px-4 pt-4 md:px-6 lg:px-8">
        <PromoBanner
          title={{ km: "ដឹកជញ្ជូនឥតគិតថ្លៃ", en: "Free delivery" }[locale]}
          subtitle={{ km: "សម្រាប់ការបញ្ជាទិញលើស $20", en: "On orders over $20" }[locale]}
        />
      </section>

      {/* Active deliveries */}
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <h2 className="text-base font-bold">{t.dashboard.activeDeliveries}</h2>
        <div className="mt-3 space-y-3">
          {active.length === 0 ? (
            <p className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-faint shadow-card">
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
        <section className="px-4 pt-5 md:px-6 lg:px-8">
          <h2 className="text-base font-bold">{t.dashboard.tracking}</h2>
          <p className="mt-0.5 text-xs text-ink-faint">{active[0].id}</p>
          <div className="mt-3 rounded-card border border-line bg-surface p-4 shadow-card">
            <ProgressStepper
              events={active[0].timeline.map((e) => ({
                ...e,
                title: e.title[locale],
                description: e.description[locale],
              }))}
              currentStatus={active[0].status}
            />
          </div>
          {active[0].driver && (
            <div className="mt-3">
              <DriverCard
                name={active[0].driver.name}
                phone={active[0].driver.phone}
                vehicle={active[0].driver.vehicle}
              />
            </div>
          )}
        </section>
      )}

      {/* History */}
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <h2 className="text-base font-bold">{t.dashboard.history}</h2>
        <div className="mt-2 rounded-card border border-line bg-surface px-4 shadow-card divide-y divide-line">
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
  const remaining = assigned;

  return (
    <>
      {/* Stats */}
      <section className="px-4 pt-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-3 gap-2.5">
          <StatCard icon={<PackageIcon className="size-5" />} value={assigned} label={t.dashboard.statAssigned} />
          <StatCard icon={<CheckIcon className="size-5" />} value={done} label={t.dashboard.statCompleted} />
          <StatCard icon={<ClockIcon className="size-5" />} value={remaining} label={t.dashboard.statRemaining} />
        </div>
      </section>

      {/* Route list */}
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <h2 className="text-base font-bold">{t.dashboard.route}</h2>
        <div className="mt-3 space-y-3">
          {active.map((d, i) => (
            <div key={d.id}>
              <div className="mb-1.5 flex items-center gap-2 px-0.5">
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
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <h2 className="text-base font-bold">{t.dashboard.progress}</h2>
        <div className="mt-3 rounded-card border border-line bg-surface p-4 shadow-card">
          <ProgressStepper
            events={[
              { time: "08:00", status: "pending" as const, title: locale === "km" ? "ចាប់ផ្តើមការងារ" : "Shift started", description: locale === "km" ? "ពិនិត្យចូលសម្រាប់ខ្សែបន្ទាត់ថ្ងៃនេះ" : "Checked in for today's route" },
              { time: "13:20", status: "picked_up" as const, title: locale === "km" ? "បានយកកញ្ចប់" : "Pickups complete", description: locale === "km" ? "បានយកកញ្ចប់ទាំងអស់ពីហាង" : "All packages collected from store" },
              { time: "14:00", status: "in_transit" as const, title: locale === "km" ? "កំពុងដឹកជញ្ជូន" : "Delivering", description: locale === "km" ? `${remaining} កន្លែងនៅសល់` : `${remaining} stops remaining` },
              { time: "17:00", status: "delivered" as const, title: locale === "km" ? "បញ្ចប់ការងារ" : "Shift ends", description: locale === "km" ? "ការដឹកជញ្ជូនទាំងអស់បានបញ្ចប់" : "All deliveries completed" },
            ]}
            currentStatus="in_transit"
          />
        </div>
      </section>

      {/* History */}
      <section className="px-4 pt-5 md:px-6 lg:px-8">
        <h2 className="text-base font-bold">{t.dashboard.history}</h2>
        <div className="mt-2 rounded-card border border-line bg-surface px-4 shadow-card divide-y divide-line">
          {completed.map((d) => (
            <HistoryRow key={d.id} delivery={d} locale={locale} statusLabel={statusLabel(d.status)} />
          ))}
        </div>
      </section>
    </>
  );
}

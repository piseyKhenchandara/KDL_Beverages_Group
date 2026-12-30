"use client";

import { useMemo, useState } from "react";
import { StatusBadge } from "@/components/dashboard/DeliveryCard";
import { ClockIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import {
  getCompletedDeliveries,
  isMarkedDelivered,
  type Delivery,
} from "@/lib/data/deliveries";
import { formatUsd } from "@/lib/format";
import { useLocale } from "@/lib/locale-context";

type Range = "today" | "week" | "month";

const RANGES: Range[] = ["today", "week", "month"];

function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function DriverHistoryPage() {
  const { t, locale } = useLocale();
  const [range, setRange] = useState<Range>("month");

  const groups = useMemo(() => {
    const today = new Date();
    const todayKey = localDateKey(today);
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);

    const completed = getCompletedDeliveries()
      .map(
        (d): Delivery =>
          isMarkedDelivered(d.id)
            ? { ...d, status: "delivered" }
            : d,
      )
      .filter((d) => {
        if (range === "today") return d.placedAt === todayKey;
        if (range === "week") {
          const date = new Date(`${d.placedAt}T00:00:00`);
          return date >= weekAgo && date <= today;
        }
        return d.placedAt.slice(0, 7) === todayKey.slice(0, 7);
      })
      .sort((a, b) => (a.placedAt < b.placedAt ? 1 : -1));

    const grouped: { date: string; items: Delivery[] }[] = [];
    for (const d of completed) {
      const last = grouped[grouped.length - 1];
      if (last && last.date === d.placedAt) {
        last.items.push(d);
      } else {
        grouped.push({ date: d.placedAt, items: [d] });
      }
    }
    return grouped;
  }, [range]);

  const rangeLabel: Record<Range, string> = {
    today: t.delivery.today,
    week: t.delivery.thisWeek,
    month: t.delivery.thisMonth,
  };

  const dateLabel = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(
      locale === "km" ? "km-KH" : "en-US",
      { weekday: "long", day: "numeric", month: "long" },
    );

  const shortDateLabel = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(
      locale === "km" ? "km-KH" : "en-US",
      { day: "numeric", month: "short" },
    );

  return (
    <div className="px-4 py-4 md:px-6 lg:px-8">
      <div className="flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-full bg-mint text-brand-dark">
          <ClockIcon className="size-4.5" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-lg font-bold leading-tight">{t.delivery.historyList}</h1>
          <p className="text-xs text-ink-soft">{t.delivery.completed}</p>
        </div>
      </div>

      {/* Date-range filter */}
      <div className="mt-4 inline-flex w-full gap-2">
        {RANGES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRange(r)}
            aria-pressed={range === r}
            className={cn(
              "flex-1 rounded-pill border px-3 py-2 text-sm font-semibold transition-colors",
              range === r
                ? "border-brand-dark bg-brand-dark text-white"
                : "border-line-strong bg-surface text-ink-soft hover:text-ink",
            )}
          >
            {rangeLabel[r]}
          </button>
        ))}
      </div>

      {/* Grouped history */}
      <div className="mt-5 space-y-5">
        {groups.length === 0 ? (
          <div className="rounded-card border border-line bg-surface p-10 text-center shadow-card">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-surface-muted text-ink-faint">
              <ClockIcon className="size-6" strokeWidth={2} />
            </span>
            <p className="mt-3 text-sm font-semibold text-ink">{t.delivery.noHistory}</p>
          </div>
        ) : (
          groups.map((group) => (
            <section key={group.date}>
              <h2 className="text-sm font-bold text-ink">{dateLabel(group.date)}</h2>
              <div className="mt-2 space-y-2.5">
                {group.items.map((d) => (
                  <article
                    key={d.id}
                    className="rounded-card border border-line bg-surface p-4 shadow-card"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold">{d.id}</p>
                        <p className="text-xs text-ink-soft">{d.customer[locale]}</p>
                      </div>
                      <StatusBadge
                        status={d.status}
                        label={t.delivery.statusLabels[d.status]}
                      />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-line pt-2.5">
                      <span className="text-xs text-ink-soft">
                        {shortDateLabel(d.placedAt)} · {t.delivery.itemsCount(d.items)}
                      </span>
                      <span className="text-sm font-bold">
                        {formatUsd(d.totalCents)}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}

"use client";

import { useLocale } from "@/lib/locale-context";
import type { Delivery } from "@/lib/data/deliveries";

interface StatusTrackerProps {
  delivery: Delivery;
}

const steps = ["pending", "picked_up", "in_transit", "arrived", "delivered", "cancelled"] as const;

export default function StatusTracker({ delivery }: StatusTrackerProps) {
  const { t, locale } = useLocale();
  const currentIndex = steps.indexOf(delivery.status);

  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold">{t.tracking.title}</h2>
        <span className="text-xs font-medium text-brand-dark bg-mint px-2.5 py-1 rounded-pill">
          {t.tracking.statusLabels[delivery.status]}
        </span>
      </div>

      <div className="flex items-center justify-between relative">
        {/* Progress line */}
        <div className="absolute top-3 left-0 right-0 h-0.5 bg-line">
          <div
            className="h-full bg-brand-dark transition-all duration-500"
            style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
          />
        </div>

        {steps.map((step, i) => {
          const completed = i <= currentIndex;
          return (
            <div key={step} className="relative flex flex-col items-center z-10">
              <div
                className={`size-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                  completed
                    ? "bg-brand-dark border-brand-dark"
                    : "bg-surface border-line"
                }`}
              >
                {completed && (
                  <svg className="size-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className="text-[10px] mt-1.5 text-ink-faint whitespace-nowrap">
                {t.tracking.statusLabels[step]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

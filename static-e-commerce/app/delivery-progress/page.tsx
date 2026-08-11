"use client";

import { useState } from "react";
import { useLocale } from "@/lib/locale-context";
import { ChevronLeftIcon, MoreIcon, CrosshairIcon } from "@/components/ui/icons";
import { deliveries } from "@/lib/data/deliveries";
import { DeliveryMap } from "@/components/dashboard/DeliveryMap";
import { DeliveryBottomSheet } from "@/components/dashboard/DeliveryBottomSheet";

/**
 * Map-first delivery tracking screen.
 *
 * Full-viewport map with minimal floating chrome:
 * - Back button + menu (top)
 * - Recenter button (bottom-right)
 * - Delivery status bottom sheet (bottom) — expands for driver info
 *
 * Desktop: status becomes a floating card on the right side of the map.
 */

const STATUS_ETA: Record<string, number> = {
  pending: 15,
  picked_up: 8,
  in_transit: 12,
  arrived: 2,
  delivered: 0,
  cancelled: 0,
};

const STATUS_DISTANCE: Record<string, number> = {
  pending: 4.2,
  picked_up: 3.1,
  in_transit: 2.4,
  arrived: 0.3,
  delivered: 0,
  cancelled: 0,
};

export default function DeliveryProgressPage() {
  const { t } = useLocale();
  const delivery = deliveries.find((d) => !["delivered", "cancelled"].includes(d.status)) ?? deliveries[0];
  const [menuOpen, setMenuOpen] = useState(false);

  const eta = STATUS_ETA[delivery.status] ?? 12;
  const distance = STATUS_DISTANCE[delivery.status] ?? 2.4;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-surface">
      {/* --- Full-screen map --- */}
      <DeliveryMap status={delivery.status} />

      {/* --- Top controls --- */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))]">
        {/* Back button */}
        <button
          type="button"
          onClick={() => window.history.back()}
          aria-label={t.nav.back}
          className="pointer-events-auto grid size-9 place-items-center rounded-full bg-white shadow-card sm:size-10"
        >
          <ChevronLeftIcon className="size-4 text-ink sm:size-5" strokeWidth={2} />
        </button>

        {/* Menu */}
        <div className="pointer-events-auto relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={t.nav.menu}
            aria-expanded={menuOpen}
            className="grid size-9 place-items-center rounded-full bg-white shadow-card sm:size-10"
          >
            <MoreIcon className="size-4 text-ink sm:size-5" strokeWidth={2} />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-11 w-44 overflow-hidden rounded-xl bg-white shadow-raised sm:top-12 sm:w-48">
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] text-ink hover:bg-surface-muted sm:px-4 sm:text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  {t.tracking.menu.help}
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] text-ink hover:bg-surface-muted sm:px-4 sm:text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  {t.tracking.menu.report}
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 border-t border-line px-3.5 py-2.5 text-left text-[13px] text-price hover:bg-surface-muted sm:px-4 sm:text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  {t.tracking.menu.leave}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* --- Recenter button (bottom-right) --- */}
      <div className="absolute right-3 bottom-[calc(170px+env(safe-area-inset-bottom))] z-10 sm:right-4 md:bottom-6 lg:right-6">
        <button
          type="button"
          aria-label="Recenter"
          className="grid size-9 place-items-center rounded-full bg-white shadow-card sm:size-10"
        >
          <CrosshairIcon className="size-4 text-ink sm:size-5" strokeWidth={2} />
        </button>
      </div>

      {/* --- Mobile & tablet: bottom sheet --- */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-3 md:px-4 lg:hidden">
        <div className="mx-auto max-w-md">
          <DeliveryBottomSheet
            status={delivery.status}
            t={t}
            etaMinutes={eta}
            distanceKm={distance}
            driver={delivery.driver}
          />
        </div>
      </div>

      {/* --- Desktop (≥1024px): floating status card --- */}
      <div className="pointer-events-none absolute right-4 bottom-4 z-20 hidden w-64 lg:right-6 lg:bottom-6 lg:block lg:w-72 xl:right-8 xl:bottom-8">
        <div className="pointer-events-auto rounded-2xl bg-white p-4 shadow-raised sm:p-5">
          <DeliveryBottomSheet
            status={delivery.status}
            t={t}
            etaMinutes={eta}
            distanceKm={distance}
            driver={delivery.driver}
            variant="card"
          />
        </div>
      </div>
    </div>
  );
}

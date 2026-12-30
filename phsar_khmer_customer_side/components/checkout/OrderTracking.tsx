"use client";

import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CheckIcon, CloseIcon, PhoneIcon } from "@/components/ui/icons";
import { useCart } from "@/lib/cart-context";
import { useLocale } from "@/lib/locale-context";
import { formatUsd } from "@/lib/format";

type Stage = "picked_up" | "delivering" | "delivered";

const STAGE_ORDER: Stage[] = ["picked_up", "delivering", "delivered"];

const DRIVER_ICON = "/map_delivery_demo/driver_view_map.png";
const TARGET_ICON = "/map_delivery_demo/mark_target_location_map.png";

const STAGE_STATUS_ICON: Record<Stage, string> = {
  picked_up: "/map_delivery_demo/driver_pickup.png",
  delivering: "/map_delivery_demo/delivering.png",
  delivered: "/map_delivery_demo/delivered.png",
};

const STAGE_ETA: Record<Stage, number> = {
  picked_up: 12,
  delivering: 6,
  delivered: 0,
};

// Total minutes for the whole trip, order-placed -> delivered. Used for the
// "total time" / "arrives by" strip, kept separate from the per-stage eta so
// the two never fight each other visually.
const TOTAL_TRIP_MINUTES = STAGE_ETA.picked_up + STAGE_ETA.delivering;

const STAGE_DURATION = 20_000;

// Real lat/lng route through central Phnom Penh (restaurant -> customer).
// Swap these for your real pickup / dropoff / live GPS coordinates.
const ROUTE: [number, number][] = [
  [11.5680, 104.9210],
  [11.5660, 104.9235],
  [11.5645, 104.9258],
  [11.5630, 104.9270],
  [11.5610, 104.9278],
  [11.5590, 104.9282],
  [11.5570, 104.9288],
  [11.5564, 104.9282],
];

const mockDriver = {
  name: "Sok Dara",
  phone: "012 345 678",
  plate: "ភ្នំពេញ 1AB-1234",
  // Real driver photo. If it 404s / fails to load, we fall back to an
  // initials avatar automatically (see `avatarFailed` below) so this never
  // breaks — just point this at your real driver-photo asset or API field.
  avatarUrl: "/map_delivery_demo/driver_avatar.jpg",
  rating: 4.9,
  deliveries: 1240,
  vehicle: "Honda Wave",
};

export type OrderSummaryItem = {
  id: string;
  name: string;
  qty: number;
  priceCents: number;
};

export type OrderSnapshot = {
  items: OrderSummaryItem[];
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  address?: string;
  note?: string;
};

export function OrderTracking({
  orderNumber,
  order,
}: {
  orderNumber: string;
  /**
   * Immutable snapshot of what was actually ordered, captured at checkout
   * time (or fetched from your order API by `orderNumber`). Pass this in —
   * don't rely on the live cart here, since the cart is typically emptied
   * right after checkout succeeds, which is why the summary was showing
   * $0.00 before.
   */
  order?: OrderSnapshot;
}) {
  const { t, locale } = useLocale();
  const { itemCount, totals } = useCart();

  const summary = order ?? {
    items: [],
    subtotalCents: totals.subtotalCents,
    deliveryFeeCents: totals.deliveryCents,
    totalCents: totals.totalCents,
  };
  const summaryItemCount = order
    ? order.items.reduce((sum, item) => sum + item.qty, 0)
    : itemCount;

  const mapContainerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markerRef = useRef<any>(null);
  const animationRef = useRef<number | null>(null);

  const [stageIndex, setStageIndex] = useState(0);
  const [eta, setEta] = useState(STAGE_ETA.picked_up);
  const [showArrivedToast, setShowArrivedToast] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const stage = STAGE_ORDER[stageIndex];

  // Fixed once, so the "arrives by" clock time doesn't jitter every tick.
  const orderPlacedAtRef = useRef(Date.now());
  const arrivalLabel = useMemo(() => {
    const arrival = new Date(
      orderPlacedAtRef.current + TOTAL_TRIP_MINUTES * 60_000,
    );
    return arrival.toLocaleTimeString(locale === "km" ? "km-KH" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [locale]);

  // Fire the arrival toast the moment the driver reaches "delivered", and
  // auto-dismiss it after a few seconds.
  useEffect(() => {
    if (stage !== "delivered") return;
    setShowArrivedToast(true);
    const timer = setTimeout(() => setShowArrivedToast(false), 6000);
    return () => clearTimeout(timer);
  }, [stage]);

  const driverIconHtml = () =>
    `<img src="${DRIVER_ICON}" class="size-12 object-contain" />`;

  // Mount the Leaflet map once, on the client only.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !mapContainerRef.current || mapRef.current) return;

      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: true,
      }).fitBounds(ROUTE, { padding: [24, 24] });

      L.control.zoom({ position: "bottomright" }).addTo(map);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      L.polyline(ROUTE, { color: "#0f6e56", weight: 4, opacity: 0.85 }).addTo(map);

      const dotIcon = (colorClass: string) =>
        L.divIcon({
          className: "",
          html: `<span class="block size-3 rounded-full ${colorClass} ring-2 ring-white"></span>`,
          iconSize: [12, 12],
          iconAnchor: [6, 6],
        });

      L.marker(ROUTE[0], { icon: dotIcon("bg-ink") }).addTo(map);
      L.marker(ROUTE[ROUTE.length - 1], {
        icon: L.divIcon({
          className: "",
          html: `<span class="grid size-9 place-items-center"><img src="${TARGET_ICON}" class="size-9 object-contain" /></span>`,
          iconSize: [36, 36],
          iconAnchor: [18, 36],
        }),
      }).addTo(map);

      markerRef.current = L.marker(ROUTE[0], {
        icon: L.divIcon({
          className: "",
          html: driverIconHtml(),
          iconSize: [48, 48],
          iconAnchor: [24, 24],
        }),
      }).addTo(map);

      mapRef.current = map;
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animate the driver marker continuously along the real route.
  useEffect(() => {
    const totalDuration = STAGE_DURATION * STAGE_ORDER.length;
    let start: number | null = null;

    const segLengths: number[] = [];
    let totalLength = 0;
    for (let i = 0; i < ROUTE.length - 1; i++) {
      const [lat1, lng1] = ROUTE[i];
      const [lat2, lng2] = ROUTE[i + 1];
      const d = Math.hypot(lat2 - lat1, lng2 - lng1);
      segLengths.push(d);
      totalLength += d;
    }

    const positionAt = (progress: number): [number, number] => {
      const target = progress * totalLength;
      let acc = 0;
      for (let i = 0; i < segLengths.length; i++) {
        if (acc + segLengths[i] >= target) {
          const segT = segLengths[i] === 0 ? 0 : (target - acc) / segLengths[i];
          const [lat1, lng1] = ROUTE[i];
          const [lat2, lng2] = ROUTE[i + 1];
          return [lat1 + (lat2 - lat1) * segT, lng1 + (lng2 - lng1) * segT];
        }
        acc += segLengths[i];
      }
      return ROUTE[ROUTE.length - 1];
    };

    const step = (ts: number) => {
      if (start === null) start = ts;
      const elapsed = Math.min(ts - start, totalDuration);
      const progress = elapsed / totalDuration;

      markerRef.current?.setLatLng(positionAt(progress));

      // Derive stage + eta from the SAME progress value so they can never drift
      // out of sync with where the marker actually is on the map.
      const stageSpan = 1 / STAGE_ORDER.length;
      const rawIndex = Math.min(
        Math.floor(progress / stageSpan),
        STAGE_ORDER.length - 1,
      );
      const withinStage = (progress - rawIndex * stageSpan) / stageSpan;
      const currentStage = STAGE_ORDER[rawIndex];
      const stageEta = STAGE_ETA[currentStage];
      const remainingEta =
        stageEta > 0 ? Math.max(1, Math.round(stageEta * (1 - withinStage))) : 0;

      setStageIndex((prev) => (prev !== rawIndex ? rawIndex : prev));
      setEta((prev) => (prev !== remainingEta ? remainingEta : prev));

      if (elapsed < totalDuration) {
        animationRef.current = requestAnimationFrame(step);
      }
    };

    animationRef.current = requestAnimationFrame(step);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const stageLabel = {
    picked_up: t.tracking.stagePickedUp,
    delivering: t.tracking.stageDelivering,
    delivered: t.tracking.stageDelivered,
  }[stage];

  return (
    <div>
      {/* Arrival toast */}
      <div
        className={`fixed inset-x-4 top-4 z-[9999] transition-all duration-300 ${
          showArrivedToast
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-3 opacity-0"
        }`}
      >
        <div className="mx-auto flex max-w-md items-center gap-3 rounded-card bg-brand-dark p-3 shadow-lg">
          <div className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-brand-dark">
            <CheckIcon className="size-5" strokeWidth={3} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">{t.tracking.stageDelivered}</p>
            <p className="text-xs text-white/80">
              {t.tracking.orderNumber} {orderNumber} · {TOTAL_TRIP_MINUTES}{" "}
              {t.tracking.minutesShort ?? "min"}
            </p>
          </div>
          <button
            type="button"
            aria-label={t.nav.close}
            onClick={() => setShowArrivedToast(false)}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center gap-2 px-4 pt-4 md:px-6 lg:px-8">
        <Link
          href="/shop"
          aria-label={t.nav.close}
          title={t.nav.close}
          className="-ml-1.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-muted"
        >
          <CloseIcon className="size-5" />
        </Link>
        <div>
          <h1 className="text-lg font-bold md:text-xl">
            {t.tracking.orderNumber} {orderNumber}
          </h1>
          <p className="text-xs text-ink-soft">
            {new Date().toLocaleTimeString(locale === "km" ? "km-KH" : "en-US", {
              hour: "2-digit",
              minute: "2-digit",
            })}{" "}
            · {t.tracking.itemsCount(summaryItemCount)} · {formatUsd(summary.totalCents)}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="mt-4 space-y-4 px-4 pb-4 md:px-6 lg:px-8">
        {/* Live map with real streets and a moving driver marker */}
        <div className="relative h-72 overflow-hidden rounded-card border border-line bg-surface-muted md:h-80">
          <div ref={mapContainerRef} className="absolute inset-0 z-0" />

          {/* Status + ETA, top left */}
          <div className="absolute left-3 top-3 z-1000 flex flex-col items-center gap-1 rounded-card bg-surface px-3 py-2 shadow-sm">
            <img src={STAGE_STATUS_ICON[stage]} alt="" className="size-8 object-contain" />
            {stage !== "delivered" && (
              <span className="text-[11px] font-semibold leading-none text-brand-dark">
                {eta} mn
              </span>
            )}
            <span className="text-[11px] font-medium leading-none text-ink-soft">
              {stageLabel}
            </span>
          </div>
        </div>

        {/* Total delivery time — only appears once the driver has actually
            arrived, right alongside the arrival notification. Stays here
            (unlike the toast, which auto-dismisses) as a lasting record. */}
        {stage === "delivered" && (
          <div className="flex items-center justify-between rounded-card border border-line bg-mint/40 p-4">
            <div className="flex items-center gap-2">
              <div className="grid size-8 shrink-0 place-items-center rounded-full bg-mint text-brand-dark">
                <CheckIcon className="size-4" strokeWidth={3} />
              </div>
              <p className="text-sm font-semibold text-brand-dark">
                {t.tracking.delivered ?? "Delivered"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-ink-soft">
                {t.tracking.totalTime ?? "Total delivery time"}
              </p>
              <p className="text-sm font-semibold">
                {TOTAL_TRIP_MINUTES} {t.tracking.minutesShort ?? "min"} ·{" "}
                {arrivalLabel}
              </p>
            </div>
          </div>
        )}

        {/* Driver info card */}
        <section className="rounded-card border border-line-strong bg-surface p-4">
          <h2 className="text-sm font-semibold">{t.tracking.driverInfo}</h2>
          <div className="mt-3 flex items-center gap-3">
            {!avatarFailed && mockDriver.avatarUrl ? (
              <img
                src={mockDriver.avatarUrl}
                alt={mockDriver.name}
                className="size-12 shrink-0 rounded-full object-cover"
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              <div className="grid size-12 shrink-0 place-items-center rounded-full bg-mint text-lg font-bold text-brand-dark">
                {mockDriver.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{mockDriver.name}</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-ink-soft">
                <span className="inline-flex items-center gap-0.5">
                  <span aria-hidden className="text-brand-dark">★</span>
                  {mockDriver.rating.toFixed(1)}
                </span>
                <span aria-hidden>·</span>
                <span>{mockDriver.vehicle}</span>
                <span aria-hidden>·</span>
                <span>
                  {mockDriver.deliveries.toLocaleString()}{" "}
                  {t.tracking.deliveries ?? "deliveries"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-soft">
                {t.delivery.plate}: {mockDriver.plate}
              </p>
            </div>
            <a
              href={`tel:${mockDriver.phone.replace(/\s/g, "")}`}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-dark text-white transition-colors hover:bg-brand-deep"
              aria-label={t.tracking.callDriver}
            >
              <PhoneIcon className="size-5" strokeWidth={2} />
            </a>
          </div>
        </section>

        {/* Order summary */}
        <section className="rounded-card border border-line-strong bg-surface p-4">
          <h2 className="text-sm font-semibold">{t.tracking.orderSummary}</h2>
          <div className="mt-3 space-y-2 text-sm">
            {summary.items.length > 0 ? (
              summary.items.map((item, index) => (
                <div key={`${item.id}-${index}`} className="flex items-center justify-between">
                  <span className="text-ink-soft">
                    {item.qty}× {item.name}
                  </span>
                  <span className="font-medium">
                    {formatUsd(item.priceCents * item.qty)}
                  </span>
                </div>
              ))
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-ink-soft">
                  {t.tracking.itemsCount(summaryItemCount)}
                </span>
                <span className="font-medium">{formatUsd(summary.subtotalCents)}</span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-line pt-2">
              <span className="text-ink-soft">
                {t.tracking.deliveryFee}
              </span>
              <span className="font-medium">{formatUsd(summary.deliveryFeeCents)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-2">
              <span className="font-semibold">{t.tracking.total}</span>
              <span className="font-bold text-green-600">{formatUsd(summary.totalCents)}</span>
            </div>
          </div>
        </section>

        {/* Delivered actions */}
        {stage === "delivered" && (
          <Link
            href="/shop"
            className="flex items-center justify-center gap-1.5 text-sm font-semibold text-brand-dark underline"
          >
            {t.tracking.backHome}
          </Link>
        )}
      </div>
    </div>
  );
}
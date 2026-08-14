"use client";

import "leaflet/dist/leaflet.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { BottomSheet } from "@/components/ui/BottomSheet";
import {
  ArrowRightIcon,
  BanknoteIcon,
  CheckIcon,
  ChevronUpIcon,
  CreditCardIcon,
  MapPinIcon,
  PhoneIcon,
  TruckIcon,
} from "@/components/ui/icons";
import type { IconProps } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import {
  getActiveDeliveries,
  markDelivered,
  type Delivery,
} from "@/lib/data/deliveries";
import { formatUsd } from "@/lib/format";
import { useLocale } from "@/lib/locale-context";

type Stage = "picked_up" | "delivering" | "delivered";
type PaymentChoice = "qr" | "cash";
type RecordedPayment = NonNullable<Delivery["paymentMethod"]>;

const STAGE_ORDER: Stage[] = ["picked_up", "delivering", "delivered"];

const STAGE_ETA: Record<Stage, number> = {
  picked_up: 12,
  delivering: 6,
  delivered: 0,
};

const STAGE_DURATION = 20_000;

const STAGE_STATUS_ICON: Record<Stage, string> = {
  picked_up: "/map_delivery_demo/driver_pickup.png",
  delivering: "/map_delivery_demo/delivering.png",
  delivered: "/map_delivery_demo/delivered.png",
};

const DRIVER_ICON = "/map_delivery_demo/driver_view_map.png";
const TARGET_ICON = "/map_delivery_demo/mark_target_location_map.png";

// Real lat/lng route through central Phnom Penh (store -> customer). Swap
// these for live GPS pickup / dropoff coordinates when the API is wired up.
const ROUTE: [number, number][] = [
  [11.568, 104.921],
  [11.566, 104.9235],
  [11.5645, 104.9258],
  [11.563, 104.927],
  [11.561, 104.9278],
  [11.559, 104.9282],
  [11.557, 104.9288],
  [11.5564, 104.9282],
];

export default function DriverDeliveryPage() {
  const { t, locale } = useLocale();

  const [activeList, setActiveList] = useState<Delivery[]>(() =>
    getActiveDeliveries(),
  );
  const [selectedId, setSelectedId] = useState<string>(
    () => getActiveDeliveries()[0]?.id ?? "",
  );
  const delivery = activeList.find((d) => d.id === selectedId) ?? activeList[0] ?? null;

  const [stageIndex, setStageIndex] = useState(0);
  const [eta, setEta] = useState(STAGE_ETA.picked_up);
  const [deliveredToast, setDeliveredToast] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentChoice, setPaymentChoice] = useState<PaymentChoice>("qr");
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markerRef = useRef<any>(null);
  const animationRef = useRef<number | null>(null);

  // Draggable bottom sheet: "peek" (collapsed) → "half" → "full"
  type SheetSnap = "peek" | "half" | "full";
  const [sheetSnap, setSheetSnap] = useState<SheetSnap>("peek");
  const sheetRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef(0);
  const dragStartHeight = useRef(0);

  const SHEET_HEIGHTS: Record<SheetSnap, string> = {
    peek: "max-h-[28vh]",
    half: "max-h-[55vh]",
    full: "max-h-[80vh]",
  };

  const cycleSheet = useCallback(() => {
    setSheetSnap((prev) =>
      prev === "peek" ? "half" : prev === "half" ? "full" : "peek",
    );
  }, []);

  const stage = STAGE_ORDER[stageIndex];
  const recorded = delivery?.paymentMethod ?? null;
  const canConfirm =
    !!delivery && (Boolean(recorded) || paymentChoice === "cash" || paymentConfirmed);

  const stageLabel = {
    picked_up: t.delivery.statusLabels.picked_up,
    delivering: t.delivery.statusLabels.in_transit,
    delivered: t.delivery.statusLabels.delivered,
  }[stage];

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

      // Brand-green route line (driver view keeps the track green, not gray).
      L.polyline(ROUTE, { color: "#1e7d4d", weight: 4, opacity: 0.85 }).addTo(map);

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

      // Driver marker with a pulsing brand-green ring.
      markerRef.current = L.marker(ROUTE[0], {
        icon: L.divIcon({
          className: "",
          html: `<span class="relative grid size-12 place-items-center"><span class="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-40"></span><img src="${DRIVER_ICON}" class="relative size-10 object-contain" /></span>`,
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
  }, []);

  // Animate the driver marker continuously along the real route, deriving the
  // stage + eta from the SAME progress value so they never drift apart.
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

  // Auto-dismiss the "delivered" toast.
  useEffect(() => {
    if (!deliveredToast) return;
    const timer = setTimeout(() => setDeliveredToast(false), 4000);
    return () => clearTimeout(timer);
  }, [deliveredToast]);

  // Every time the sheet opens for an order, start at the QR default with the
  // bank confirmation still pending. Cash is the manual fallback the driver
  // switches to.
  function openPaymentSheet() {
    setPaymentChoice("qr");
    setPaymentConfirmed(false);
    setPaymentOpen(true);
  }

  function handleConfirmDelivered() {
    if (!delivery || !canConfirm) return;
    markDelivered(delivery.id);
    const next = activeList.filter((d) => d.id !== delivery.id);
    setActiveList(next);
    setSelectedId(next[0]?.id ?? "");
    setPaymentOpen(false);
    setDeliveredToast(true);
  }

  const recordedLabel = (m: RecordedPayment) =>
    m === "cash" ? t.delivery.cash : t.delivery.qrBank;

  return (
    <div className="relative h-full min-h-[70vh]">
      {/* Leaflet map fills the whole live area */}
      <div ref={mapContainerRef} className="absolute inset-0 z-0" />

      {/* Status + ETA pill */}
      {delivery && (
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
      )}

      {/* Bottom draggable sheet: delivery switcher + customer/order card */}
      {delivery && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-1000 flex flex-col justify-end">
          {/* Delivery switcher pills — slim strip above the sheet */}
          {activeList.length > 1 && (
            <div className="no-scrollbar pointer-events-auto flex gap-2 overflow-x-auto px-3 pb-2">
              {activeList.map((d) => {
                const selected = d.id === delivery.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedId(d.id)}
                    aria-pressed={selected}
                    className={cn(
                      "shrink-0 rounded-pill border px-3 py-1.5 text-xs font-semibold transition-colors",
                      selected
                        ? "border-brand-dark bg-brand-dark text-white"
                        : "border-line-strong bg-surface text-ink-soft",
                    )}
                  >
                    {d.id}
                  </button>
                );
              })}
            </div>
          )}

          {/* Draggable handle + sheet */}
          <div
            ref={sheetRef}
            className={cn(
              "pointer-events-auto flex w-full flex-col rounded-t-3xl border border-b-0 border-line bg-surface shadow-raised transition-[max-height] duration-300 ease-out",
              SHEET_HEIGHTS[sheetSnap],
            )}
          >
            {/* Drag handle / peek toggle */}
            <button
              type="button"
              onClick={cycleSheet}
              className="flex w-full flex-col items-center pt-2 pb-1"
              aria-label={t.delivery.expandOrder}
            >
              <span className="h-1 w-10 rounded-full bg-line-strong" />
              <span className="mt-1 inline-flex items-center gap-1 text-[0.65rem] font-medium text-ink-faint">
                <ChevronUpIcon
                  className={cn(
                    "size-3 transition-transform",
                    sheetSnap === "full" ? "rotate-180" : "",
                  )}
                />
                {sheetSnap === "peek"
                  ? t.delivery.swipeUp
                  : sheetSnap === "half"
                    ? t.delivery.swipeUpMore
                    : t.delivery.swipeDown}
              </span>
            </button>

            {/* Scrollable content area */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {/* ===== PEEK: essentials only ===== */}
              <div className="px-4 pb-2">
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-ink-soft">{t.delivery.customerInfo}</p>
                    <p className="truncate text-base font-bold">
                      {delivery.customer[locale]}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {delivery.address[locale]}
                    </p>
                  </div>
                  <a
                    href={`tel:${delivery.phone.replace(/\s/g, "")}`}
                    aria-label={t.delivery.call}
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-dark text-white transition-colors hover:bg-brand-deep"
                  >
                    <PhoneIcon className="size-5" strokeWidth={2} />
                  </a>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(delivery.address[locale])}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t.delivery.navigate}
                    className="grid size-11 shrink-0 place-items-center rounded-full border border-line-strong bg-surface text-ink transition-colors hover:border-brand-dark hover:text-brand-dark"
                  >
                    <ArrowRightIcon className="size-5" strokeWidth={2} />
                  </a>
                </div>
              </div>

              {/* ===== HALF & FULL: stage progress + address detail ===== */}
              {sheetSnap !== "peek" && (
                <div className="px-4 pb-2">
                  {/* Address + instructions */}
                  <div className="flex items-start gap-2 rounded-lg bg-surface-muted p-3">
                    <MapPinIcon className="mt-0.5 size-4 shrink-0 text-brand-dark" />
                    <div className="min-w-0">
                      <p className="text-sm text-ink">{delivery.address[locale]}</p>
                      {delivery.instructions && (
                        <p className="mt-0.5 text-xs text-ink-soft">
                          {t.delivery.instructions}: {delivery.instructions[locale]}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Stage progress — brand green track */}
                  <div className="mt-3">
                    <StageProgress stage={stage} />
                  </div>
                </div>
              )}

              {/* ===== FULL: itemized order ===== */}
              {sheetSnap === "full" && (
                <div className="border-t border-line px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                    {t.delivery.orderSummary}
                  </p>
                  <div className="mt-2 space-y-1.5 text-sm">
                    {delivery.itemDetails.map((item, i) => (
                      <div
                        key={`${item.name.en}-${i}`}
                        className="flex justify-between gap-3"
                      >
                        <span className="text-ink-soft">
                          {item.quantity}× {item.name[locale]}
                        </span>
                        <span className="font-medium">
                          {formatUsd(item.priceCents * item.quantity)}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between gap-3 border-t border-line pt-1.5">
                      <span className="text-ink-soft">{t.delivery.deliveryFee}</span>
                      <span className="font-medium">
                        {formatUsd(delivery.deliveryFeeCents)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="font-semibold">{t.delivery.total}</span>
                      <span className="font-bold text-green-600">
                        {formatUsd(delivery.totalCents)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ===== Always-visible bottom: Mark Delivered ===== */}
            <div className="shrink-0 border-t border-line px-4 py-3">
              <button
                type="button"
                onClick={openPaymentSheet}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-pill bg-brand-deep px-6 text-base font-semibold text-white transition-colors select-none hover:bg-brand-dark active:bg-brand-dark"
              >
                {t.delivery.markDelivered} · {formatUsd(delivery.totalCents)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* No active deliveries */}
      {!delivery && (
        <div className="absolute inset-0 z-1000 flex flex-col items-center justify-center gap-2 bg-surface-muted/95 px-6 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-mint text-brand-dark">
            <TruckIcon className="size-7" strokeWidth={2} />
          </span>
          <p className="text-base font-bold">{t.delivery.noActive}</p>
          <p className="text-sm text-ink-soft">{t.delivery.noActiveHint}</p>
          <ButtonLink href="/driver/history" variant="outline" className="mt-2">
            {t.delivery.history}
          </ButtonLink>
        </div>
      )}

      {/* Delivered toast */}
      <div
        className={`fixed inset-x-4 top-4 z-[9999] transition-all duration-300 ${
          deliveredToast
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-3 opacity-0"
        }`}
      >
        <div className="mx-auto flex max-w-md items-center gap-3 rounded-card bg-brand-dark p-3 shadow-lg">
          <div className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-brand-dark">
            <CheckIcon className="size-5" strokeWidth={3} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">
              {t.delivery.deliveryComplete}
            </p>
            <p className="text-xs text-white/80">{delivery?.id}</p>
          </div>
        </div>
      </div>

      {/* Payment confirmation sheet */}
      <BottomSheet
        open={paymentOpen && !!delivery}
        onClose={() => setPaymentOpen(false)}
        title={t.delivery.confirmDelivery}
        footer={
          <Button fullWidth disabled={!canConfirm} onClick={handleConfirmDelivered}>
            {t.delivery.markDelivered}
          </Button>
        }
      >
        {delivery && (
          <div className="space-y-4">
            <div className="rounded-card bg-surface-muted p-4 text-center">
              <p className="text-xs text-ink-soft">{t.delivery.total}</p>
              <p className="mt-0.5 text-2xl font-bold">
                {formatUsd(delivery.totalCents)}
              </p>
            </div>

            {recorded ? (
              // Payment already recorded upstream — read-only state.
              <div className="rounded-card border border-mint-deep bg-mint/40 p-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mint text-brand-dark">
                    <CheckIcon className="size-5" strokeWidth={3} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-brand-dark">
                      {t.delivery.paymentAlreadyConfirmed}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {recordedLabel(recorded)} · {formatUsd(delivery.totalCents)}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                    {t.delivery.paymentMethod}
                  </p>
                  <div className="mt-2 space-y-2">
                    <MethodRow
                      selected={paymentChoice === "qr"}
                      onSelect={() => setPaymentChoice("qr")}
                      Icon={CreditCardIcon}
                      label={t.delivery.qrBank}
                      note={t.delivery.qrBankNote}
                    />
                    <MethodRow
                      selected={paymentChoice === "cash"}
                      onSelect={() => setPaymentChoice("cash")}
                      Icon={BanknoteIcon}
                      label={t.delivery.cash}
                      note={t.delivery.cashNote}
                    />
                  </div>
                </div>

                {paymentChoice === "qr" ? (
                  paymentConfirmed ? (
                    <div className="flex items-center gap-3 rounded-card border border-mint-deep bg-mint/40 p-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-brand-dark">
                        <CheckIcon className="size-4" strokeWidth={3} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-brand-dark">
                          {t.delivery.paymentConfirmed}
                        </p>
                        <p className="text-xs text-ink-soft">
                          {formatUsd(delivery.totalCents)}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-card border border-line bg-surface-muted p-4">
                      <div className="flex items-center gap-2">
                        <span className="relative flex size-2.5" aria-hidden="true">
                          <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-dark opacity-70" />
                          <span className="relative inline-flex size-2.5 rounded-full bg-brand-dark" />
                        </span>
                        <p className="text-sm font-semibold">
                          {t.delivery.awaitingConfirmation}
                        </p>
                      </div>
                      <p className="mt-1 text-xs text-ink-soft">
                        {t.delivery.awaitingHint}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        fullWidth
                        className="mt-3"
                        onClick={() => setPaymentConfirmed(true)}
                      >
                        {t.delivery.paymentReceived}
                      </Button>
                    </div>
                  )
                ) : (
                  <div className="rounded-card border border-line bg-surface-muted p-3">
                    <p className="text-xs text-ink-soft">{t.delivery.cashNote}</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  );
}

/** Brand-green three-stage progress track (picked up → delivering → delivered). */
function StageProgress({ stage }: { stage: Stage }) {
  const { t } = useLocale();
  const stageLabels: Record<Stage, string> = {
    picked_up: t.delivery.statusLabels.picked_up,
    delivering: t.delivery.statusLabels.in_transit,
    delivered: t.delivery.statusLabels.delivered,
  };
  const currentIndex = STAGE_ORDER.indexOf(stage);

  return (
    <div>
      <div className="flex items-center">
        {STAGE_ORDER.map((s, i) => {
          const isLast = i === STAGE_ORDER.length - 1;
          const done = currentIndex > i;
          const current = currentIndex === i;
          return (
            <div key={s} className={cn("flex items-center", !isLast && "flex-1")}>
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full transition-colors",
                  done
                    ? "bg-brand-dark text-white"
                    : current
                      ? "bg-brand-dark text-white ring-4 ring-mint"
                      : "border-2 border-line bg-surface text-ink-faint",
                )}
              >
                {done ? (
                  <CheckIcon className="size-4" strokeWidth={3} />
                ) : (
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      current ? "bg-white" : "bg-current",
                    )}
                  />
                )}
              </span>
              {!isLast && (
                <span
                  className={cn(
                    "h-0.5 flex-1",
                    currentIndex > i ? "bg-brand-dark" : "bg-line",
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 grid grid-cols-3">
        {STAGE_ORDER.map((s) => {
          const idx = STAGE_ORDER.indexOf(s);
          return (
            <p
              key={s}
              className={cn(
                "text-[0.65rem] font-medium leading-tight",
                currentIndex >= idx ? "text-brand-dark" : "text-ink-faint",
                idx === 0
                  ? "text-left"
                  : idx === STAGE_ORDER.length - 1
                    ? "text-right"
                    : "text-center",
              )}
            >
              {stageLabels[s]}
            </p>
          );
        })}
      </div>
    </div>
  );
}

/** Selectable payment-method row used inside the confirmation sheet. */
function MethodRow({
  selected,
  onSelect,
  Icon,
  label,
  note,
}: {
  selected: boolean;
  onSelect: () => void;
  Icon: (props: IconProps) => React.ReactElement;
  label: string;
  note: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "flex w-full items-center gap-3 rounded-card border p-3 text-left transition-colors",
        selected ? "border-brand-dark bg-mint/50" : "border-line-strong bg-surface",
      )}
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full",
          selected ? "bg-brand-dark text-white" : "bg-surface-muted text-ink-soft",
        )}
      >
        <Icon className="size-5" strokeWidth={2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="block text-xs text-ink-soft">{note}</span>
      </span>
      <span
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-full border-2",
          selected
            ? "border-brand-dark bg-brand-dark text-white"
            : "border-line-strong",
        )}
      >
        {selected && <CheckIcon className="size-3" strokeWidth={3.5} />}
      </span>
    </button>
  );
}

"use client";

import { useRef, useState, useCallback } from "react";
import {
  TruckIcon,
  PhoneIcon,
  ClockIcon,
  MapPinIcon,
  CheckIcon,
  PackageIcon,
  StarIcon,
  ChatIcon,
} from "@/components/ui/icons";
import type { DeliveryStatus } from "@/lib/data/deliveries";
import type { Dictionary } from "@/lib/i18n";

interface DeliveryBottomSheetProps {
  status: DeliveryStatus;
  t: Dictionary;
  etaMinutes: number;
  distanceKm: number;
  driver?: { name: string; phone: string; vehicle: string };
  /** "sheet" = mobile bottom sheet (top rounding + top shadow). "card" = desktop floating card (parent handles rounding/shadow). */
  variant?: "sheet" | "card";
}

/**
 * Floating bottom sheet for the delivery tracking screen.
 *
 * Collapsed: status icon + Khmer title + description + ETA pill.
 * Expanded: adds distance, driver info card with call/chat actions.
 *
 * Drag-up expands, drag-down collapses. On desktop (>640px) the sheet
 * becomes a floating card on the right side — the parent handles that
 * layout difference, this component just renders the content.
 */

const STATUS_ICON_MAP: Record<DeliveryStatus, typeof TruckIcon> = {
  pending: PackageIcon,
  picked_up: TruckIcon,
  in_transit: TruckIcon,
  arrived: TruckIcon,
  delivered: CheckIcon,
  cancelled: PackageIcon,
};

function getStatusKey(status: DeliveryStatus) {
  switch (status) {
    case "pending": return "confirmed";
    case "picked_up": return "toPickup";
    case "in_transit": return "delivering";
    case "arrived": return "nearby";
    case "delivered": return "arrived";
    case "cancelled": return "cancelled";
  }
}

export function DeliveryBottomSheet({
  status,
  t,
  etaMinutes,
  distanceKm,
  driver,
  variant = "sheet",
}: DeliveryBottomSheetProps) {
  const [expanded, setExpanded] = useState(false);
  const dragStartY = useRef(0);
  const isDragging = useRef(false);

  const sheet = t.tracking.bottomSheet;
  const statusKey = getStatusKey(status);
  const title = sheet[`${statusKey}Title` as keyof typeof sheet] as string;
  const body = sheet[`${statusKey}Body` as keyof typeof sheet] as string;
  const Icon = STATUS_ICON_MAP[status];
  const isArrived = status === "delivered" || status === "arrived";
  const isCancelled = status === "cancelled";

  /* --- Touch drag gestures --- */
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    dragStartY.current = e.touches[0].clientY;
    isDragging.current = false;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    const dy = e.touches[0].clientY - dragStartY.current;
    if (Math.abs(dy) > 8) isDragging.current = true;
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!isDragging.current) return;
    const dy = e.changedTouches[0].clientY - dragStartY.current;
    // Drag down > 60px collapses; drag up > 60px expands
    if (dy > 60 && expanded) setExpanded(false);
    if (dy < -60 && !expanded) setExpanded(true);
  }, [expanded]);

  const toggleExpanded = () => {
    if (isDragging.current) return;
    setExpanded((v) => !v);
  };

  return (
    <div
      className={`pointer-events-auto bg-white ${
        variant === "sheet"
          ? "rounded-t-2xl shadow-[0_-4px_24px_rgb(37_61_78_/0.12)]"
          : "rounded-2xl"
      }`}
      role="region"
      aria-label={t.tracking.title}
    >
      {/* Drag handle area */}
      <div
        className="flex cursor-pointer flex-col items-center pt-1.5 pb-0.5 select-none sm:pt-2 sm:pb-1"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={toggleExpanded}
        role="button"
        aria-expanded={expanded}
        aria-label={expanded ? "Collapse" : "Expand"}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleExpanded();
          }
        }}
      >
        <div className="h-1 w-9 rounded-full bg-line-strong/50" />
      </div>

      {/* --- Collapsed content (always visible) --- */}
      <div className="px-4 pb-3 sm:px-5 sm:pb-4">
        <div className="flex items-start gap-2.5 sm:gap-3">
          {/* Status icon */}
          <div
            className={`grid size-9 shrink-0 place-items-center rounded-xl sm:size-10 ${
              isCancelled
                ? "bg-ink-faint/10"
                : isArrived
                  ? "bg-mint"
                  : "bg-[#1a6b4a]/10"
            }`}
          >
            <Icon
              className={`size-[18px] sm:size-5 ${
                isCancelled
                  ? "text-ink-faint"
                  : isArrived
                    ? "text-brand-dark"
                    : "text-[#1a6b4a]"
              }`}
              strokeWidth={2}
            />
          </div>

          {/* Title + body */}
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-bold leading-snug text-ink sm:text-[15px]">
              {title}
            </p>
            <p className="mt-0.5 text-[12px] leading-snug text-ink-soft sm:text-[13px]">
              {body}
            </p>
          </div>

          {/* ETA pill */}
          {!isCancelled && !isArrived && (
            <div className="flex shrink-0 items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 sm:gap-1.5 sm:px-3 sm:py-1.5">
              <ClockIcon className="size-3 text-ink-soft sm:size-3.5" strokeWidth={2} />
              <span className="text-[11px] font-semibold text-ink sm:text-xs">
                {sheet.etaMinutes(etaMinutes)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* --- Expanded content --- */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-out ${
          expanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="border-t border-line px-4 pt-3 pb-5 sm:px-5 sm:pt-4 sm:pb-6">
          {/* Distance + ETA row */}
          <div className="flex items-center gap-3 pb-3 sm:gap-4 sm:pb-4">
            <div className="flex items-center gap-1 text-[11px] text-ink-soft sm:gap-1.5 sm:text-xs">
              <MapPinIcon className="size-3 sm:size-3.5" strokeWidth={2} />
              <span>{sheet.distance(distanceKm)}</span>
            </div>
            {!isCancelled && !isArrived && (
              <div className="flex items-center gap-1 text-[11px] text-ink-soft sm:gap-1.5 sm:text-xs">
                <ClockIcon className="size-3 sm:size-3.5" strokeWidth={2} />
                <span>{sheet.etaMinutes(etaMinutes)}</span>
              </div>
            )}
          </div>

          {/* Driver info card */}
          {driver && !isCancelled && (
            <div className="rounded-xl bg-surface-muted p-2.5 sm:p-3">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-faint sm:mb-2 sm:text-[11px]">
                {t.tracking.driver.yourDriver}
              </p>
              <div className="flex items-center gap-2.5 sm:gap-3">
                {/* Avatar */}
                <div className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-ink-soft sm:size-10">
                  <TruckIcon className="size-[18px] sm:size-5" strokeWidth={2} />
                </div>
                {/* Name + rating */}
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-ink sm:text-sm">{driver.name}</p>
                  <div className="flex items-center gap-1">
                    <StarIcon className="size-3 text-star" />
                    <span className="text-[11px] text-ink-soft sm:text-xs">4.9</span>
                  </div>
                </div>
                {/* Actions */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <a
                    href={`tel:${driver.phone.replace(/\s/g, "")}`}
                    aria-label={t.tracking.driver.call}
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-[#1a6b4a] text-white sm:size-9"
                  >
                    <PhoneIcon className="size-[15px] sm:size-4" strokeWidth={2} />
                  </a>
                  <button
                    type="button"
                    aria-label={t.tracking.driver.chat}
                    className="grid size-8 shrink-0 place-items-center rounded-full border border-line-strong bg-white text-ink-soft sm:size-9"
                  >
                    <ChatIcon className="size-[15px] sm:size-4" strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

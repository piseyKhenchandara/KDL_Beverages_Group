"use client";

import { PackageIcon, TruckIcon, MapPinIcon, CheckIcon, CloseIcon } from "@/components/ui/icons";
import type { DeliveryStatus } from "@/lib/data/deliveries";

/** Vertical progress timeline. Each step is a status from the delivery's
 *  timeline. The active step (matching the delivery's current status) is
 *  highlighted; completed steps are dimmed; upcoming steps are outlined. */
export function ProgressStepper({
  events,
  currentStatus,
}: {
  events: { time: string; status: DeliveryStatus; title: string; description: string }[];
  currentStatus: DeliveryStatus;
}) {
  const statusOrder: DeliveryStatus[] = ["pending", "picked_up", "in_transit", "arrived", "delivered"];
  const cancelled = currentStatus === "cancelled";

  function stepState(eventStatus: DeliveryStatus) {
    if (cancelled && eventStatus === "cancelled") return "active" as const;
    if (cancelled) return "completed" as const;
    const eventIdx = statusOrder.indexOf(eventStatus);
    const currentIdx = statusOrder.indexOf(currentStatus);
    if (eventIdx < currentIdx) return "completed" as const;
    if (eventIdx === currentIdx) return "active" as const;
    return "upcoming" as const;
  }

  return (
    <ol className="space-y-0">
      {events.map((event, i) => {
        const state = stepState(event.status);
        const Icon = iconForStatus(event.status);
        return (
          <li key={`${event.time}-${event.status}`} className="relative flex gap-3 pb-5 last:pb-0">
            {/* Rail */}
            {i < events.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute left-[15px] top-10 h-[calc(100%-2.5rem)] w-0.5 bg-line"
              />
            )}
            {/* Marker */}
            <span
              className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full ${
                state === "completed"
                  ? "bg-brand-dark text-white"
                  : state === "active"
                    ? "bg-brand-dark text-white ring-4 ring-mint"
                    : "border border-line bg-surface-muted text-ink-faint"
              }`}
            >
              <Icon className="size-3.5" strokeWidth={2} />
            </span>
            {/* Content */}
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs text-ink-faint">{event.time}</span>
                <span
                  className={`text-sm font-semibold ${
                    state === "upcoming" ? "text-ink-faint" : "text-ink"
                  }`}
                >
                  {event.title}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-soft">{event.description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function iconForStatus(status: DeliveryStatus) {
  switch (status) {
    case "pending":
    case "picked_up":
      return PackageIcon;
    case "in_transit":
      return TruckIcon;
    case "arrived":
      return MapPinIcon;
    case "delivered":
      return CheckIcon;
    case "cancelled":
      return CloseIcon;
  }
}

"use client";

import { PackageIcon, TruckIcon, MapPinIcon, CheckIcon, CloseIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { DeliveryStatus } from "@/lib/data/deliveries";

/** Horizontal progress stepper — foodpanda style: icons connected by a line. */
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
    <div className="overflow-x-auto no-scrollbar">
      <ol className="flex min-w-max items-start gap-0">
        {events.map((event, i) => {
          const state = stepState(event.status);
          const Icon = iconForStatus(event.status);
          const isLast = i === events.length - 1;

          return (
            <li key={`${event.time}-${event.status}`} className="flex items-start">
              {/* Step column */}
              <div className="flex flex-col items-center gap-2">
                {/* Marker */}
                <span
                  className={cn(
                    "relative z-10 grid size-9 shrink-0 place-items-center rounded-full transition-all",
                    state === "completed"
                      ? "bg-brand-dark text-white"
                      : state === "active"
                        ? "bg-brand-dark text-white ring-4 ring-mint"
                        : "border-2 border-line bg-surface text-ink-faint",
                  )}
                >
                  <Icon className="size-4" strokeWidth={2} />
                </span>
                {/* Label */}
                <div className="w-20 text-center">
                  <p
                    className={cn(
                      "text-[0.7rem] font-semibold leading-tight",
                      state === "upcoming" ? "text-ink-faint" : "text-ink",
                    )}
                  >
                    {event.title}
                  </p>
                  <p className="mt-0.5 text-[0.65rem] text-ink-faint">{event.time}</p>
                </div>
              </div>

              {/* Connector rail */}
              {!isLast && (
                <span
                  className={cn(
                    "mt-4 h-0.5 w-8",
                    stepState(events[i + 1].status) === "completed" ||
                      (cancelled && events[i + 1].status !== "pending")
                      ? "bg-brand-dark"
                      : "bg-line",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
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

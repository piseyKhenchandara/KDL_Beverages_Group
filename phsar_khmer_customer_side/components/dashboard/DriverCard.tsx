"use client";

import { TruckIcon, PhoneIcon } from "@/components/ui/icons";

/** Driver info card — avatar, name, vehicle, contact button. */
export function DriverCard({
  name,
  phone,
  vehicle,
}: {
  name: string;
  phone: string;
  vehicle: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-card border border-line bg-surface p-3.5 shadow-card">
      <div className="grid size-12 shrink-0 place-items-center rounded-full bg-mint text-brand-dark">
        <TruckIcon className="size-5" strokeWidth={2} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{name}</p>
        <p className="text-xs text-ink-faint">{vehicle}</p>
      </div>
      <a
        href={`tel:${phone.replace(/\s/g, "")}`}
        aria-label={`Call ${name}`}
        className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-dark text-white"
      >
        <PhoneIcon className="size-4" strokeWidth={2} />
      </a>
    </div>
  );
}

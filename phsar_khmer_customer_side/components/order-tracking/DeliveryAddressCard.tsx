"use client";

import { MapPinIcon } from "@/components/ui/icons";

interface DeliveryAddressCardProps {
  address: string;
  distance: number;
}

export default function DeliveryAddressCard({ address, distance }: DeliveryAddressCardProps) {
  return (
    <div className="mt-4 rounded-2xl border border-line bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint text-brand-dark">
          <MapPinIcon className="size-5" strokeWidth={2} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">Delivery Address</p>
          <p className="mt-0.5 text-xs text-ink-faint leading-relaxed">{address}</p>
          <p className="mt-1 text-xs font-medium text-brand-dark">{distance} km away</p>
        </div>
      </div>
    </div>
  );
}

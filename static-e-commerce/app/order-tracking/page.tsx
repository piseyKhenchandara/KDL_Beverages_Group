"use client";

import { useState, useEffect } from "react";
import { useLocale } from "@/lib/locale-context";
import StatusTracker from "@/components/order-tracking/StatusTracker";
import MapView from "@/components/order-tracking/MapView";
import DeliveryAddressCard from "@/components/order-tracking/DeliveryAddressCard";
import { deliveries } from "@/lib/data/deliveries";

const OrderTrackingPage = () => {
  const { t, locale } = useLocale();
  const [currentDelivery, setCurrentDelivery] = useState(deliveries[0]);
  const [position, setPosition] = useState(0); // 0-100 for animation

  useEffect(() => {
    const interval = setInterval(() => {
      setPosition((prev) => (prev >= 100 ? 0 : prev + 1));
    }, 150);
    return () => clearInterval(interval);
  }, []);

  const handleMarkArrived = () => {
    setCurrentDelivery({ ...currentDelivery, status: "arrived" });
  };

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="bg-white border-b px-4 py-3 flex items-center">
        <button className="text-2xl mr-4">←</button>
        <h1 className="text-xl font-bold">{t.tracking.title}</h1>
      </div>

      <div className="p-4">
        <StatusTracker delivery={currentDelivery} />

        <div className="mt-6 rounded-2xl overflow-hidden shadow-sm border border-line bg-white">
          <MapView delivery={currentDelivery} position={position} />
          <div className="p-4 border-t">
            <p className="text-sm text-ink-faint">{t.tracking.estimatedArrival}</p>
            <p className="text-2xl font-bold text-brand-dark">11:16</p>
          </div>
        </div>

        <DeliveryAddressCard address={currentDelivery.address[locale]} distance={2.4} />

        <button
          onClick={handleMarkArrived}
          className="mt-6 w-full bg-brand-dark text-white py-4 rounded-2xl font-semibold text-lg"
        >
          ដល់គោលដៅ
        </button>
      </div>
    </div>
  );
};

export default OrderTrackingPage;

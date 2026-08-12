"use client";

import { useState, useEffect } from "react";
import { useLocale } from "@/lib/locale-context";

const DeliveryProgressPage = () => {
  const { t } = useLocale();
  const [position, setPosition] = useState(45); // 0-100 mock progress

  useEffect(() => {
    const interval = setInterval(() => {
      setPosition((prev) => (prev >= 100 ? 0 : prev + 1));
    }, 120);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3 flex items-center">
        <button className="text-2xl mr-4">←</button>
        <h1 className="text-xl font-bold">{t.tracking.title}</h1>
      </div>

      <div className="p-4">
        {/* Mock Map */}
        <div className="relative rounded-2xl overflow-hidden shadow-sm border border-line bg-white h-64">
          {/* Map background - mock warehouse area */}
          <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] opacity-30" />

          {/* Warehouse Pin (left) */}
          <div className="absolute left-8 top-1/2 -translate-y-1/2 z-20">
            <div className="w-10 h-10 bg-white rounded-full shadow flex items-center justify-center border-4 border-brand-dark">
              🏪
            </div>
            <div className="text-xs font-bold mt-1 text-center">Warehouse</div>
          </div>

          {/* Delivery Pin (right) */}
          <div className="absolute right-8 top-1/2 -translate-y-1/2 z-20">
            <div className="w-10 h-10 bg-white rounded-full shadow flex items-center justify-center border-4 border-red-500">
              📍
            </div>
            <div className="text-xs font-bold mt-1 text-center text-red-500">User</div>
          </div>

          {/* Route line */}
          <div className="absolute left-8 right-8 top-1/2 h-1 bg-gray-300 rounded-full z-10" />
          <div
            className="absolute left-8 top-1/2 h-1 bg-gradient-to-r from-blue-400 to-red-500 rounded-full z-10 transition-all"
            style={{ width: `${position}%` }}
          />

          {/* Moving Scooter Icon */}
          <div
            className="absolute top-1/2 -translate-y-1/2 z-30 text-3xl transition-all duration-300"
            style={{ left: `${position}%` }}
          >
            🛵
          </div>

          {/* ETA */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white px-6 py-2 rounded-2xl shadow text-center">
            <p className="text-xs text-ink-faint">ETA</p>
            <p className="text-3xl font-bold text-brand-dark">11:16</p>
          </div>
        </div>

        {/* Status Tracker */}
        <div className="mt-6">
          <div className="text-sm font-medium mb-3">4-step delivery progress</div>
          <div className="flex gap-2 bg-surface p-2 rounded-2xl">
            <div className="flex-1 text-center">
              <div className="w-8 h-8 mx-auto bg-white rounded-full shadow flex items-center justify-center text-lg">✅</div>
              <div className="text-xs mt-1 text-green-600">Warehouse Accepted</div>
            </div>
            <div className="flex-1 text-center">
              <div className="w-8 h-8 mx-auto bg-white rounded-full shadow flex items-center justify-center text-lg">📦</div>
              <div className="text-xs mt-1 text-ink-faint">Preparing</div>
            </div>
            <div className="flex-1 text-center">
              <div className="w-8 h-8 mx-auto bg-white rounded-full shadow flex items-center justify-center text-lg">🛵</div>
              <div className="text-xs mt-1 text-ink-faint">Delivering</div>
            </div>
            <div className="flex-1 text-center">
              <div className="w-8 h-8 mx-auto bg-white rounded-full shadow flex items-center justify-center text-lg">🏠</div>
              <div className="text-xs mt-1 text-ink-faint">Delivered</div>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-ink-faint">
          Mock UI • No real backend
        </div>
      </div>
    </div>
  );
};

export default DeliveryProgressPage;

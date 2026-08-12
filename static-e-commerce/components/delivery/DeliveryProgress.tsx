"use client";

import { useState, useEffect } from "react";

interface DeliveryProgressProps {
  onClose?: () => void;
}

const STATUS_DATA = [
  {
    key: "warehouse",
    label: "ស្តុកទទួលបានហើយ",
    icon: "✅",
    color: "text-red-500",
    completed: true,
  },
  {
    key: "preparing",
    label: "កំពុងរៀបចំ",
    icon: "📦⏰",
    color: "text-gray-400",
    completed: true,
  },
  {
    key: "delivering",
    label: "កំពុងដឹកជញ្ជូន",
    icon: "🛵",
    color: "text-red-500",
    completed: true,
  },
  {
    key: "delivered",
    label: "ដឹកជញ្ជូនរួចរាល់",
    icon: "🏠✅",
    color: "text-gray-400",
    completed: false,
  },
];

export default function DeliveryProgress({ onClose }: DeliveryProgressProps) {
  const [currentStep, setCurrentStep] = useState(2); // 0-indexed
  const [progress, setProgress] = useState(75);
  const [time, setTime] = useState("11:16");

  // Mock delivery data
  const delivery = {
    address: "ផ្ទះលេខ ១២, ផ្លូវ ២៧១, បឹងកក់, ភ្នំពេញ",
    distance: "2.4 km",
    eta: "11:16",
  };

  // Simulate moving scooter
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 8, 100));
      setTime((t) => {
        let [h, m] = t.split(":").map(Number);
        m += 3;
        if (m >= 60) {
          h += 1;
          m -= 60;
        }
        return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
      });
    }, 2800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Top Navigation */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-100 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-black"
          >
            ←
          </button>
          <h1 className="font-semibold text-lg">Delivery Progress</h1>
        </div>
        <div className="text-sm text-orange-600 font-medium">Order #DL-A7F3B2</div>
      </div>

      <div className="p-4 pb-20">
        {/* 4-Step Status Tracker */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            {STATUS_DATA.map((step, index) => (
              <div key={step.key} className="flex flex-col items-center relative">
                {/* Step Circle */}
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl border-2 shadow-sm transition-all duration-300 ${
                    index < currentStep
                      ? "bg-red-500 border-red-500 text-white"
                      : index === currentStep
                      ? "bg-orange-500 border-orange-500 text-white"
                      : "bg-gray-200 border-gray-300 text-gray-400"
                  }`}
                >
                  {step.icon}
                </div>

                {/* Step Label */}
                <div
                  className={`text-[10px] mt-2 text-center font-medium leading-tight max-w-[68px] ${
                    index < currentStep
                      ? "text-red-500"
                      : index === currentStep
                      ? "text-orange-500"
                      : "text-gray-400"
                  }`}
                >
                  {step.label}
                </div>

                {/* Progress Line */}
                {index < 3 && (
                  <div
                    className="absolute top-5 left-12 right-12 h-1 bg-gray-200 -z-10"
                    style={{
                      background: `linear-gradient(to right, ${
                        index < currentStep ? "#EF4444" : "#E5E7EB"
                      }  ${index < currentStep ? progress : 0}%, #E5E7EB 0%)`,
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Map Container */}
        <div className="relative mb-6 rounded-3xl overflow-hidden bg-gray-100 shadow-sm" style={{ height: "260px" }}>
          {/* Fake Map Background */}
          <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,#f3f4f6_0,#f3f4f6_8px,transparent_8px,transparent_16px)]" />

          {/* Route Line */}
          <svg width="100%" height="100%" className="absolute inset-0" style={{ pointerEvents: "none" }}>
            <line
              x1="15%"
              y1="35%"
              x2="85%"
              y2="65%"
              stroke="#EF4444"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="6,12"
            />
          </svg>

          {/* Warehouse Pin */}
          <div
            className="absolute left-[18%] top-[32%] -translate-x-1/2 -translate-y-1/2 z-10"
            style={{ pointerEvents: "none" }}
          >
            <div className="text-4xl">📍</div>
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] bg-white px-2 py-0.5 rounded-full shadow text-red-500 font-medium">
              Warehouse
            </div>
          </div>

          {/* Delivery Address Pin */}
          <div
            className="absolute left-[78%] top-[68%] -translate-x-1/2 -translate-y-1/2 z-10"
            style={{ pointerEvents: "none" }}
          >
            <div className="text-4xl">📍</div>
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] bg-white px-2 py-0.5 rounded-full shadow text-red-500 font-medium">
              Address
            </div>
          </div>

          {/* Moving Scooter */}
          <div
            className="absolute transition-all duration-300"
            style={{
              left: `${15 + (85 - 15) * (progress / 100)}%`,
              top: `${38 + (28) * (progress / 100)}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <div className="text-5xl scale-75">🛵</div>
            <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-white px-3 py-1 text-xs font-medium shadow rounded-2xl text-orange-600 border border-orange-200">
              ETA {time}
            </div>
          </div>

          {/* Status Badge */}
          <div className="absolute bottom-4 left-4 bg-white rounded-2xl shadow px-4 py-2 text-xs font-medium flex items-center gap-2">
            <span className="text-red-500">●</span>
            <span>Delivering now</span>
          </div>
        </div>

        {/* Address Card */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-start gap-4">
            <div className="text-3xl mt-1">🏠</div>
            <div className="flex-1">
              <div className="text-sm text-gray-500 mb-1">Delivery Address</div>
              <div className="text-[15px] leading-tight font-medium text-gray-900">
                {delivery.address}
              </div>
              <div className="flex items-center gap-2 mt-4 text-orange-600 text-sm font-medium">
                <span>2.4 km away</span>
                <span className="text-gray-300">•</span>
                <span>ETA {time}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fake Action Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4">
        <button
          onClick={() => onClose?.()}
          className="w-full h-14 bg-orange-500 hover:bg-orange-600 transition-colors text-white font-semibold rounded-2xl text-base shadow-lg"
        >
          Track Order Live
        </button>
      </div>
    </div>
  );
}

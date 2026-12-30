"use client";

import type { Delivery } from "@/lib/data/deliveries";

interface MapViewProps {
  delivery: Delivery;
  position: number;
}

export default function MapView({ delivery, position }: MapViewProps) {
  const t = position / 100;

  return (
    <div className="relative w-full h-48 bg-gradient-to-br from-[#e8edf2] to-[#d5dde6] overflow-hidden">
      {/* Dot grid */}
      <svg className="absolute inset-0 w-full h-full opacity-30" aria-hidden="true">
        <defs>
          <pattern id="map-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="0.8" fill="#9aa6b5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#map-dots)" />
      </svg>

      {/* Route path */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M 50 150 C 100 80, 200 160, 300 60 S 380 40, 380 40"
          fill="none"
          stroke="#b0b8c2"
          strokeWidth="3"
          strokeDasharray="6 4"
          strokeLinecap="round"
        />
        <path
          d="M 50 150 C 100 80, 200 160, 300 60 S 380 40, 380 40"
          fill="none"
          stroke="#1a6b4a"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${t * 280} ${(1 - t) * 280}`}
        />
      </svg>

      {/* Store pin */}
      <div className="absolute" style={{ left: "10%", top: "60%" }}>
        <div className="size-5 rounded-full bg-amber-600 border-2 border-white shadow flex items-center justify-center">
          <span className="text-[8px] text-white font-bold">ហាង</span>
        </div>
      </div>

      {/* Destination pin */}
      <div className="absolute" style={{ right: "8%", top: "15%" }}>
        <div className="size-5 rounded-full bg-price border-2 border-white shadow flex items-center justify-center">
          <span className="text-[8px] text-white font-bold">អ្នក</span>
        </div>
      </div>

      {/* Driver marker */}
      <div
        className="absolute transition-all duration-100"
        style={{
          left: `${10 + t * 80}%`,
          top: `${60 - t * 45}%`,
        }}
      >
        <div className="relative -translate-x-1/2 -translate-y-1/2">
          <div className="absolute inset-0 rounded-full bg-[#1a6b4a]/30 animate-ping" />
          <div className="relative size-4 rounded-full bg-[#1a6b4a] border-2 border-white shadow" />
        </div>
      </div>
    </div>
  );
}

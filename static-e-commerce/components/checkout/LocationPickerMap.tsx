"use client";

import { useState, useEffect } from "react";
import { CrosshairIcon, MapPinIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/Select";

export interface PhnomPenhLocation {
  id: string;
  name: string;
  address: string;
  province: string;
  x: number;
  y: number;
}

export const PHNOM_PENH_LOCATIONS: PhnomPenhLocation[] = [
  {
    id: "bkk1",
    name: "បឹងកេងកង ១ (BKK1)",
    address: "ផ្លូវ ៥១, សង្កាត់បឹងកេងកង ១, ខណ្ឌបឹងកេងកង, ភ្នំពេញ",
    province: "រាជធានីភ្នំពេញ",
    x: 200,
    y: 200,
  },
  {
    id: "central-market",
    name: "ផ្សារថ្មី (Central Market)",
    address: "ផ្លូវ ១២៦, សង្កាត់ផ្សារថ្មី ១, ខណ្ឌដូនពេញ, ភ្នំពេញ",
    province: "រាជធានីភ្នំពេញ",
    x: 180,
    y: 130,
  },
  {
    id: "russian-market",
    name: "ទួលទំពូង (Russian Market)",
    address: "ផ្លូវ ១៥៥, សង្កាត់ទួលទំពូង ១, ខណ្ឌចំការមន, ភ្នំពេញ",
    province: "រាជធានីភ្នំពេញ",
    x: 150,
    y: 260,
  },
  {
    id: "koh-pich",
    name: "កោះពេជ្រ (Koh Pich)",
    address: "មហាវិថីកោះពេជ្រ, សង្កាត់ទន្លេបាសាក់, ខណ្ឌចំការមន, ភ្នំពេញ",
    province: "រាជធានីភ្នំពេញ",
    x: 290,
    y: 210,
  },
  {
    id: "toul-kork",
    name: "ទួលគោក (Toul Kork)",
    address: "ផ្លូវ ២៨៩, សង្កាត់បឹងកក់ ២, ខណ្ឌទួលគោក, ភ្នំពេញ",
    province: "រាជធានីភ្នំពេញ",
    x: 110,
    y: 120,
  },
];

interface LocationPickerMapProps {
  onSelectLocation: (location: { address: string; province: string }) => void;
  selectedAddress?: string;
}

export function LocationPickerMap({ onSelectLocation, selectedAddress }: LocationPickerMapProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [customPoint, setCustomPoint] = useState<{ x: number; y: number } | null>(null);

  const currentLocation = PHNOM_PENH_LOCATIONS[selectedIndex];

  // Set default Phnom Penh location on initial load if no address provided
  useEffect(() => {
    if (!selectedAddress) {
      onSelectLocation({
        address: PHNOM_PENH_LOCATIONS[0].address,
        province: PHNOM_PENH_LOCATIONS[0].province,
      });
    }
  }, []);

  const handleSelectPreset = (index: number) => {
    setSelectedIndex(index);
    setCustomPoint(null);
    const loc = PHNOM_PENH_LOCATIONS[index];
    onSelectLocation({
      address: loc.address,
      province: loc.province,
    });
  };

  const handleRecenter = () => {
    handleSelectPreset(0);
  };

  const activeX = customPoint ? customPoint.x : currentLocation.x;
  const activeY = customPoint ? customPoint.y : currentLocation.y;

  return (
    <div className="space-y-2 mt-2">
      <div className="flex items-center justify-between text-xs text-ink-soft">
        <span className="font-medium text-ink flex items-center gap-1.5">
          <MapPinIcon className="size-4 text-brand-dark" />
          ផែនទីទីតាំងក្នុងរាជធានីភ្នំពេញ
        </span>
        <button
          type="button"
          onClick={handleRecenter}
          className="text-brand-dark hover:underline font-semibold flex items-center gap-1"
        >
          <CrosshairIcon className="size-3.5" />
          ទីតាំងបច្ចុប្បន្ន
        </button>
      </div>

      {/* Embedded Map Card — decluttered: only the active pin renders on the
          map itself. Other presets are no longer plotted with on-map labels;
          they live in the chip strip below so nothing overlaps. */}
      <div className="relative w-full h-52 sm:h-60 rounded-xl overflow-hidden border border-line-strong bg-[#e4eaf0] shadow-inner select-none">
        <svg
          viewBox="0 0 400 400"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full cursor-crosshair"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 400;
            const y = ((e.clientY - rect.top) / rect.height) * 400;
            setCustomPoint({ x, y });
            const customAddr = `ផ្លូវលេខ ${Math.floor(x)}, សង្កាត់បឹងកេងកង, ខណ្ឌបឹងកេងកង, ភ្នំពេញ`;
            onSelectLocation({
              address: customAddr,
              province: "រាជធានីភ្នំពេញ",
            });
          }}
        >
          <defs>
            <filter id="embedded-loc-shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#8B0000" floodOpacity={0.35} />
            </filter>
            <radialGradient id="embedded-pulse" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8B0000" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#8B0000" stopOpacity={0} />
            </radialGradient>
            <linearGradient id="embedded-map-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e8edf2" />
              <stop offset="100%" stopColor="#dde3ea" />
            </linearGradient>
            <style>{`
              @keyframes pulse-loc-embed {
                0% { r: 14; opacity: 0.6; }
                100% { r: 30; opacity: 0; }
              }
              .pulse-location-embed { animation: pulse-loc-embed 2s ease-out infinite; }
            `}</style>
          </defs>

          {/* Map surface background */}
          <rect x="0" y="0" width="400" height="400" fill="url(#embedded-map-bg)" />

          {/* Tonle Sap & Mekong River */}
          <path
            d="M 280 0 Q 270 120 290 180 T 360 400"
            fill="none"
            stroke="#a4c4df"
            strokeWidth="28"
            strokeLinecap="round"
          />
          <path
            d="M 390 130 Q 320 170 290 180 T 180 400"
            fill="none"
            stroke="#a4c4df"
            strokeWidth="20"
            strokeLinecap="round"
          />

          {/* Parks */}
          <rect x="180" y="160" width="45" height="45" rx="10" fill="#bdcfbf" opacity={0.5} />
          <rect x="250" y="240" width="60" height="50" rx="10" fill="#bdcfbf" opacity={0.4} />
          <circle cx="120" cy="110" r="30" fill="#bdcfbf" opacity={0.35} />

          {/* City blocks */}
          <rect x="130" y="40" width="55" height="50" rx="6" fill="#ffffff" opacity={0.7} />
          <rect x="195" y="40" width="60" height="60" rx="6" fill="#ffffff" opacity={0.7} />
          <rect x="120" y="110" width="50" height="55" rx="6" fill="#ffffff" opacity={0.65} />
          <rect x="120" y="180" width="50" height="60" rx="6" fill="#ffffff" opacity={0.65} />
          <rect x="180" y="220" width="60" height="55" rx="6" fill="#ffffff" opacity={0.6} />
          <rect x="250" y="120" width="40" height="50" rx="6" fill="#ffffff" opacity={0.6} />

          {/* Main Roads */}
          <path d="M0 120 H400" stroke="#bcc5d1" strokeWidth="9" fill="none" />
          <path d="M0 200 H400" stroke="#bcc5d1" strokeWidth="9" fill="none" />
          <path d="M0 270 H400" stroke="#bcc5d1" strokeWidth="9" fill="none" />
          <path d="M110 0 V400" stroke="#bcc5d1" strokeWidth="9" fill="none" />
          <path d="M180 0 V400" stroke="#bcc5d1" strokeWidth="9" fill="none" />
          <path d="M250 0 V400" stroke="#bcc5d1" strokeWidth="9" fill="none" />

          {/* Active Pin only (with Animated Pulse) — the preset pins/labels
              that used to clutter the map have been removed from here */}
          <g transform={`translate(${activeX}, ${activeY})`} filter="url(#embedded-loc-shadow)">
            <circle cx="0" cy="0" r="16" fill="url(#embedded-pulse)" className="pulse-location-embed" />
            <path
              d="M 0 -18 C -7 -18 -12 -12 -12 -5 C -12 4 0 16 0 16 C 0 16 12 4 12 -5 C 12 -12 7 -18 0 -18 Z"
              fill="#8B0000"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <circle cx="0" cy="-6" r="4" fill="#ffffff" />
          </g>
        </svg>

        {/* Current Location Badge */}
        <div className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full border border-line shadow-sm flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-dark opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-dark"></span>
          </span>
          <span className="text-[11px] font-semibold text-ink">
            {customPoint ? "ទីតាំងដែលបានជ្រើសរើស" : currentLocation.name}
          </span>
        </div>

        {/* Recenter Button */}
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Recenter Phnom Penh"
          className="absolute bottom-2.5 right-2.5 p-2 rounded-full bg-white shadow-md hover:bg-surface-muted text-ink border border-line transition-transform active:scale-95"
        >
          <CrosshairIcon className="size-4 text-brand-dark" />
        </button>
      </div>

      {/* Nearby location chips — replaces the on-map pin clutter. Tapping a
          chip does exactly what tapping its old map pin used to do. */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-0.5 px-0.5 [&::-webkit-scrollbar]:hidden">
        {PHNOM_PENH_LOCATIONS.map((loc, idx) => {
          const isSelected = idx === selectedIndex && !customPoint;
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => handleSelectPreset(idx)}
              className={`shrink-0 px-3 py-1.5 rounded-full border text-xs font-medium transition ${
                isSelected
                  ? "bg-brand-dark border-brand-dark text-white"
                  : "bg-white border-line-strong text-ink hover:bg-surface-muted"
              }`}
            >
              {loc.name}
            </button>
          );
        })}
      </div>

      {/* Phnom Penh Location Quick Selector Dropdown */}
      <Select
        value={
          customPoint
            ? "ទីតាំងលើផែនទី"
            : PHNOM_PENH_LOCATIONS[selectedIndex]?.name ?? ""
        }
        onChange={(name) => {
          const idx = PHNOM_PENH_LOCATIONS.findIndex((l) => l.name === name);
          if (idx >= 0) handleSelectPreset(idx);
        }}
        options={[
          ...(customPoint ? ["ទីតាំងលើផែនទី"] : []),
          ...PHNOM_PENH_LOCATIONS.map((l) => l.name),
        ]}
        icon={<MapPinIcon className="size-4" strokeWidth={2} />}
      />
    </div>
  );
}